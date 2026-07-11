import { useState, useEffect } from "react";
import { T } from "../theme";
import { Card, Btn, Input, Select, Modal, EmptyState, Spinner } from "../components/UI";
import { exportToPDF, exportToCSV } from "../utils/export";
import { useApp } from "../AppContext";

const EMPTY = { studentId:"", batchId:"", amountPaid:"", paymentDate:"", mode:"UPI", status:"Pending", remarks:"" };

const STATUS_STYLE = {
  Paid:    { bg:T.greenLight,  color:T.green  },
  Partial: { bg:T.orangeLight, color:T.orange },
  Pending: { bg:T.redLight,    color:T.red    },
};

export default function FeesPage({ batches, allStudents, api }) {
  const { addToast, addNotif, role } = useApp();
  const isAdmin = role === "ADMIN";

  const [payments,      setPayments]  = useState([]);
  const [loading,       setLoading]   = useState(false);
  const [filterBatch,   setFBatch]    = useState("all");
  const [filterStatus,  setFStatus]   = useState("all");
  const [search,        setSearch]    = useState("");
  const [modalOpen,     setModal]     = useState(false);
  const [editPayment,   setEdit]      = useState(null);
  const [form,          setForm]      = useState(EMPTY);
  const [errors,        setErrors]    = useState({});
  const [saving,        setSaving]    = useState(false);

  useEffect(() => { loadPayments(); }, []);

  async function loadPayments() {
    setLoading(true);
    try {
      // load all fees across all batches
      const results = await Promise.all(batches.map(b =>
        fetch(`http://localhost:8080/fees/batch/${b.id}`).then(r=>r.json())
      ));
      setPayments(results.flat().filter(Boolean));
    } catch { addToast("Failed to load fees.", "error"); }
    finally { setLoading(false); }
  }

  function openAdd() { setEdit(null); setForm(EMPTY); setErrors({}); setModal(true); }
  function openEdit(p) { setEdit(p); setForm({
    studentId:p.studentId, batchId:p.batchId,
    amountPaid:String(p.amountPaid), paymentDate:p.paymentDate,
    mode:p.mode, status:p.status, remarks:p.remarks||"",
  }); setErrors({}); setModal(true); }
  function closeModal() { setModal(false); setEdit(null); }

  function validate() {
    const e = {};
    if (!form.studentId)         e.student = "Select a student.";
    if (!form.batchId)           e.batch   = "Select a batch.";
    if (!form.amountPaid || isNaN(form.amountPaid) || +form.amountPaid < 0) e.amount = "Enter valid amount.";
    if (!form.paymentDate)       e.date    = "Payment date required.";
    setErrors(e); return Object.keys(e).length===0;
  }

  async function handleSave() {
    if (!validate()) return;
    setSaving(true);
    const batch   = batches.find(b=>b.id===form.batchId);
    const student = allStudents.find(s=>s.id===form.studentId);
    const payload = { ...form, amountPaid:parseInt(form.amountPaid), totalFees:batch?.fees||0 };
    try {
      if (editPayment) {
        await fetch(`http://localhost:8080/fees/${editPayment.id}`,
          { method:"PUT", headers:{"Content-Type":"application/json"}, body:JSON.stringify(payload) });
        addToast("Payment updated!", "success");
        addNotif(`Fee payment for ${student?.name} updated.`, "success");
      } else {
        await fetch("http://localhost:8080/fees",
          { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(payload) });
        addToast("Payment recorded!", "success");
        addNotif(`Fee payment of ₹${form.amountPaid} recorded for ${student?.name}.`, "info");
      }
      closeModal(); loadPayments();
    } catch { addToast("Request failed.", "error"); }
    finally { setSaving(false); }
  }

  async function handleDelete(p) {
    const student = allStudents.find(s=>s.id===p.studentId);
    if (!window.confirm(`Delete payment record for "${student?.name}"?`)) return;
    try {
      await fetch(`http://localhost:8080/fees/${p.id}`, { method:"DELETE" });
      addToast("Record deleted.", "success");
      loadPayments();
    } catch { addToast("Failed.", "error"); }
  }

  // Auto-compute status based on amount
  function handleAmountChange(val) {
    const batch = batches.find(b=>b.id===form.batchId);
    const total = batch?.fees || 0;
    const paid  = parseInt(val) || 0;
    let status = "Pending";
    if (paid >= total)      status = "Paid";
    else if (paid > 0)      status = "Partial";
    setForm(f => ({ ...f, amountPaid:val, status }));
  }

  const filtered = payments
    .filter(p => filterBatch==="all" || p.batchId===filterBatch)
    .filter(p => filterStatus==="all" || p.status===filterStatus)
    .filter(p => {
      const s = allStudents.find(st=>st.id===p.studentId);
      return !search || s?.name.toLowerCase().includes(search.toLowerCase());
    });

  const totalCollected = payments.filter(p=>p.status==="Paid").reduce((s,p)=>s+p.amountPaid,0);
  const totalPending   = payments.filter(p=>p.status==="Pending").length;
  const totalPartial   = payments.filter(p=>p.status==="Partial").length;

  // students filtered by selected batch in modal
  const modalStudents = form.batchId
    ? allStudents.filter(s=>s.batchId===form.batchId)
    : allStudents;

  return (
    <div style={{ padding:"1.5rem", display:"flex", flexDirection:"column", gap:"1.25rem" }}>
      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:10 }}>
        <div>
          <h2 style={{ fontWeight:800, fontSize:22, color:T.text }}>💰 Fee Tracking</h2>
          <p style={{ color:T.muted, fontSize:13 }}>Track, record and manage student fee payments</p>
        </div>
        {isAdmin && <Btn onClick={openAdd}>➕ Record Payment</Btn>}
      </div>

      {/* Summary cards */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))", gap:12 }}>
        {[
          { label:"Total Collected", value:`₹${totalCollected.toLocaleString("en-IN")}`, color:T.green,  bg:T.greenLight,   icon:"💵" },
          { label:"Paid",            value:payments.filter(p=>p.status==="Paid").length,  color:T.green,  bg:T.greenLight,   icon:"✅" },
          { label:"Partial",         value:totalPartial,                                   color:T.orange, bg:T.orangeLight,  icon:"🔶" },
          { label:"Pending",         value:totalPending,                                   color:T.red,    bg:T.redLight,     icon:"⏳" },
        ].map(s=>(
          <div key={s.label} onClick={()=>setFStatus(s.label==="Total Collected"?"all":s.label)}
            style={{ background:s.bg, border:`1.5px solid ${s.color}33`, borderRadius:12,
              padding:"14px 16px", cursor:"pointer", transition:"transform .15s",
              display:"flex", alignItems:"center", gap:12 }}
            onMouseEnter={e=>e.currentTarget.style.transform="translateY(-2px)"}
            onMouseLeave={e=>e.currentTarget.style.transform="translateY(0)"}>
            <span style={{ fontSize:24 }}>{s.icon}</span>
            <div>
              <div style={{ fontSize:11, color:s.color, fontWeight:700,
                textTransform:"uppercase", letterSpacing:".06em" }}>{s.label}</div>
              <div style={{ fontSize:20, fontWeight:800, color:T.text, marginTop:2 }}>{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      <Card>
        {/* Toolbar */}
        <div style={{ padding:"1rem 1.25rem", borderBottom:`1px solid ${T.border}`,
          display:"flex", gap:10, flexWrap:"wrap", alignItems:"center" }}>
          <div style={{ flex:1, minWidth:180, position:"relative" }}>
            <span style={{ position:"absolute", left:11, top:"50%",
              transform:"translateY(-50%)", pointerEvents:"none", color:T.muted }}>🔍</span>
            <input value={search} onChange={e=>setSearch(e.target.value)}
              placeholder="Search by student name…"
              style={{ width:"100%", height:38, border:`1.5px solid ${T.border}`,
                borderRadius:9, paddingLeft:34, fontSize:14, color:T.text, background:"#fff", outline:"none" }}
              onFocus={e=>e.target.style.borderColor=T.primaryMid}
              onBlur={e=>e.target.style.borderColor=T.border}
            />
          </div>
          <select value={filterBatch} onChange={e=>setFBatch(e.target.value)}
            style={{ height:38, border:`1.5px solid ${T.border}`, borderRadius:9,
              padding:"0 12px", fontSize:13, color:T.text, background:"#fff", outline:"none", minWidth:150 }}>
            <option value="all">All Batches</option>
            {batches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <select value={filterStatus} onChange={e=>setFStatus(e.target.value)}
            style={{ height:38, border:`1.5px solid ${T.border}`, borderRadius:9,
              padding:"0 12px", fontSize:13, color:T.text, background:"#fff", outline:"none", minWidth:130 }}>
            <option value="all">All Status</option>
            <option value="Paid">Paid</option>
            <option value="Partial">Partial</option>
            <option value="Pending">Pending</option>
          </select>
          <Btn variant="ghost" size="sm" onClick={() => exportToCSV("fee_records",
            ["Student","Batch","Amount Paid","Total Fees","Date","Mode","Status"],
            filtered.map(p=>{
              const s=allStudents.find(st=>st.id===p.studentId);
              const b=batches.find(bt=>bt.id===p.batchId);
              return [s?.name,b?.name,p.amountPaid,p.totalFees,p.paymentDate,p.mode,p.status];
            }))}>⬇ CSV</Btn>
          <Btn variant="ghost" size="sm" onClick={loadPayments}>↻ Refresh</Btn>
        </div>

        {loading ? <Spinner /> : filtered.length===0 ? (
          <EmptyState icon="💰" title="No payment records"
            sub={isAdmin ? "Click \"Record Payment\" to add the first record." : "No fee records yet."}
            action={isAdmin && <Btn onClick={openAdd} style={{ marginTop:12 }}>➕ Record Payment</Btn>}
          />
        ) : (
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
              <thead>
                <tr style={{ background:T.faint }}>
                  {["#","Student","Batch","Amount Paid","Total Fees","Progress","Date","Mode","Status","Actions"].map(h=>(
                    <th key={h} style={{ padding:"10px 14px", textAlign:"left", fontSize:11,
                      color:T.muted, fontWeight:700, letterSpacing:".05em",
                      textTransform:"uppercase", borderBottom:`1px solid ${T.border}`, whiteSpace:"nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((p,i)=>{
                  const student = allStudents.find(s=>s.id===p.studentId);
                  const batch   = batches.find(b=>b.id===p.batchId);
                  const pct     = p.totalFees ? Math.min(100,Math.round((p.amountPaid/p.totalFees)*100)) : 0;
                  const sc      = STATUS_STYLE[p.status] || STATUS_STYLE.Pending;
                  return (
                    <tr key={p.id}
                      style={{ background:i%2===0?"#fff":T.faint }}
                      onMouseEnter={e=>e.currentTarget.style.background=T.primaryLight+"22"}
                      onMouseLeave={e=>e.currentTarget.style.background=i%2===0?"#fff":T.faint}>
                      <td style={{ padding:"11px 14px", color:T.muted, fontWeight:600 }}>{i+1}</td>
                      <td style={{ padding:"11px 14px", fontWeight:600 }}>{student?.name||"—"}</td>
                      <td style={{ padding:"11px 14px" }}>
                        <span style={{ background:T.primaryLight, color:T.primary,
                          fontSize:11, padding:"3px 8px", borderRadius:6, fontWeight:600 }}>
                          {batch?.name||"—"}
                        </span>
                      </td>
                      <td style={{ padding:"11px 14px", fontWeight:700, color:T.green }}>
                        ₹{p.amountPaid.toLocaleString("en-IN")}
                      </td>
                      <td style={{ padding:"11px 14px", color:T.muted }}>
                        ₹{p.totalFees?.toLocaleString("en-IN")||"—"}
                      </td>
                      <td style={{ padding:"11px 14px", minWidth:100 }}>
                        <div style={{ height:6, background:T.faint, borderRadius:99, overflow:"hidden", marginBottom:3 }}>
                          <div style={{ height:"100%", width:`${pct}%`,
                            background:pct>=100?T.green:pct>0?T.orange:T.red,
                            borderRadius:99, transition:"width .4s" }} />
                        </div>
                        <span style={{ fontSize:10, color:T.muted }}>{pct}%</span>
                      </td>
                      <td style={{ padding:"11px 14px", color:T.muted }}>{p.paymentDate}</td>
                      <td style={{ padding:"11px 14px" }}>
                        <span style={{ background:T.faint, color:T.textSub,
                          fontSize:11, padding:"3px 8px", borderRadius:6, fontWeight:500 }}>{p.mode}</span>
                      </td>
                      <td style={{ padding:"11px 14px" }}>
                        <span style={{ background:sc.bg, color:sc.color,
                          padding:"4px 10px", borderRadius:20, fontSize:11, fontWeight:700 }}>
                          {p.status}
                        </span>
                      </td>
                      <td style={{ padding:"11px 14px" }}>
                        {isAdmin && (
                          <div style={{ display:"flex", gap:6 }}>
                            <Btn variant="success" size="sm" onClick={()=>openEdit(p)}>✏️</Btn>
                            <Btn variant="danger"  size="sm" onClick={()=>handleDelete(p)}>🗑️</Btn>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Modal */}
      <Modal open={modalOpen} onClose={closeModal}
        title={editPayment ? "Edit Payment" : "Record Fee Payment"} width={520}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          <div style={{ gridColumn:"1/-1" }}>
            <label style={{ fontSize:12, fontWeight:600, color:T.textSub, display:"block", marginBottom:5 }}>Batch</label>
            <select value={form.batchId} onChange={e=>setForm(f=>({...f,batchId:e.target.value,studentId:""}))}
              style={{ width:"100%", height:40, border:`1.5px solid ${errors.batch?T.red:T.border}`,
                borderRadius:9, padding:"0 12px", fontSize:14, color:T.text, background:"#fff", outline:"none" }}>
              <option value="">— Select batch —</option>
              {batches.map(b=><option key={b.id} value={b.id}>{b.name} (₹{b.fees.toLocaleString("en-IN")})</option>)}
            </select>
            {errors.batch && <span style={{ fontSize:11, color:T.red }}>{errors.batch}</span>}
          </div>
          <div style={{ gridColumn:"1/-1" }}>
            <label style={{ fontSize:12, fontWeight:600, color:T.textSub, display:"block", marginBottom:5 }}>Student</label>
            <select value={form.studentId} onChange={e=>setForm(f=>({...f,studentId:e.target.value}))}
              style={{ width:"100%", height:40, border:`1.5px solid ${errors.student?T.red:T.border}`,
                borderRadius:9, padding:"0 12px", fontSize:14, color:T.text, background:"#fff", outline:"none" }}>
              <option value="">— Select student —</option>
              {modalStudents.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            {errors.student && <span style={{ fontSize:11, color:T.red }}>{errors.student}</span>}
          </div>
          <Input label="Amount Paid (₹)" type="number" min="0"
            value={form.amountPaid}
            onChange={e=>handleAmountChange(e.target.value)}
            error={errors.amount} />
          <Input label="Payment Date" type="date"
            value={form.paymentDate} onChange={e=>setForm(f=>({...f,paymentDate:e.target.value}))}
            error={errors.date} />
          <Select label="Payment Mode" value={form.mode} onChange={e=>setForm(f=>({...f,mode:e.target.value}))}>
            <option>Cash</option><option>UPI</option>
            <option>Bank Transfer</option><option>Cheque</option>
          </Select>
          <Select label="Status" value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>
            <option>Paid</option><option>Partial</option><option>Pending</option>
          </Select>
          <div style={{ gridColumn:"1/-1" }}>
            <label style={{ fontSize:12, fontWeight:600, color:T.textSub, display:"block", marginBottom:5 }}>Remarks</label>
            <input value={form.remarks} onChange={e=>setForm(f=>({...f,remarks:e.target.value}))}
              placeholder="Optional note…"
              style={{ width:"100%", height:40, border:`1.5px solid ${T.border}`,
                borderRadius:9, padding:"0 12px", fontSize:14, color:T.text, background:"#fff", outline:"none" }} />
          </div>
        </div>
        {form.batchId && form.amountPaid && (
          <div style={{ marginTop:12, background:T.primaryLight, borderRadius:8, padding:"10px 14px", fontSize:13 }}>
            💡 Status auto-set to <strong>{form.status}</strong> based on amount
            (₹{form.amountPaid} of ₹{batches.find(b=>b.id===form.batchId)?.fees||0})
          </div>
        )}
        <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:16 }}>
          <Btn variant="ghost" onClick={closeModal}>Cancel</Btn>
          <Btn onClick={handleSave} disabled={saving}>
            {saving?"Saving…":editPayment?"Update":"Record Payment"}
          </Btn>
        </div>
      </Modal>
    </div>
  );
}