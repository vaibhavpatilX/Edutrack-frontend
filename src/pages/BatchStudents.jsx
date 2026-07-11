import { useState } from "react";
import { T } from "../theme";
import { Card, Btn, Input, Select, Modal, EmptyState, Spinner, StatusBadge } from "../components/UI";
import { exportToPDF, exportToCSV } from "../utils/export";
import { useApp } from "../AppContext";

const EMPTY = { name:"", email:"", phone:"", enrollmentDate:"", status:"Active" };

export default function BatchStudentsPage({ batch, students, loading, onRefresh, setPage, api }) {
  const { addToast, addNotif, role } = useApp();
  const isAdmin = role === "ADMIN";

  const [search, setSearch]    = useState("");
  const [filterStatus, setFS]  = useState("all");
  const [modalOpen, setModal]  = useState(false);
  const [editS, setEdit]       = useState(null);
  const [form, setForm]        = useState(EMPTY);
  const [errors, setErrors]    = useState({});
  const [saving, setSaving]    = useState(false);

  if (!batch) return <div style={{ padding:"2rem", color:T.muted }}>No batch selected.</div>;

  function openAdd()  { setEdit(null); setForm(EMPTY); setErrors({}); setModal(true); }
  function openEdit(s){ setEdit(s); setForm({ name:s.name, email:s.email, phone:s.phone,
    enrollmentDate:s.enrollmentDate, status:s.status }); setErrors({}); setModal(true); }
  function close()    { setModal(false); setEdit(null); }

  function validate() {
    const e = {};
    if (!form.name.trim())         e.name  = "Name required.";
    if (!form.email.includes("@")) e.email = "Valid email required.";
    if (form.phone.length < 10)    e.phone = "10-digit phone required.";
    if (!form.enrollmentDate)      e.date  = "Date required.";
    setErrors(e); return Object.keys(e).length===0;
  }

  async function handleSave() {
    if (!validate()) return;
    setSaving(true);
    try {
      if (editS) {
        await api.updateStudent(editS.id, { ...form, batchId:batch.id });
        addToast("Student updated!", "success");
        addNotif(`"${form.name}" was updated.`, "success");
      } else {
        await api.createStudent({ ...form, batchId:batch.id });
        addToast("Student enrolled!", "success");
        addNotif(`"${form.name}" enrolled in ${batch.name}.`, "info");
      }
      close(); onRefresh();
    } catch { addToast("Request failed.", "error"); }
    finally { setSaving(false); }
  }

  async function handleDelete(s) {
    if (!window.confirm(`Remove "${s.name}" from ${batch.name}?`)) return;
    try {
      await api.deleteStudent(s.id);
      addToast("Student removed.", "success");
      addNotif(`"${s.name}" removed from ${batch.name}.`, "warning");
      onRefresh();
    } catch { addToast("Delete failed.", "error"); }
  }

  const filtered = students
    .filter(s => {
      const q = search.toLowerCase();
      return s.name.toLowerCase().includes(q) || s.email.toLowerCase().includes(q);
    })
    .filter(s => filterStatus==="all" || s.status===filterStatus);

  const activeCount = students.filter(s=>s.status==="Active").length;

  return (
    <div style={{ padding:"1.5rem", display:"flex", flexDirection:"column", gap:"1.25rem" }}>

      {/* Back + header */}
      <div>
        <button onClick={() => setPage("batches")} style={{
          background:"none", border:"none", color:T.primary, fontWeight:600,
          fontSize:13, cursor:"pointer", display:"flex", alignItems:"center", gap:5, marginBottom:10,
        }}>← Back to Batches</button>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:10 }}>
          <div>
            <h2 style={{ fontWeight:800, fontSize:22, color:T.text }}>👥 {batch.name}</h2>
            <p style={{ color:T.muted, fontSize:13, marginTop:2 }}>
              Fees: ₹{batch.fees.toLocaleString("en-IN")} · {students.length} students · {activeCount} active
            </p>
          </div>
          {isAdmin && <Btn onClick={openAdd}>➕ Enroll Student</Btn>}
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10 }}>
        {[
          { label:"Total", value:students.length, color:T.primary, bg:T.primaryLight },
          { label:"Active", value:activeCount, color:T.green, bg:T.greenLight },
          { label:"Inactive", value:students.length-activeCount, color:T.muted, bg:T.faint },
        ].map(s=>(
          <div key={s.label} style={{ background:s.bg, border:`1px solid ${s.color}22`,
            borderRadius:12, padding:"12px 16px" }}>
            <div style={{ fontSize:11, color:s.color, fontWeight:700,
              textTransform:"uppercase", letterSpacing:".06em" }}>{s.label}</div>
            <div style={{ fontSize:22, fontWeight:800, color:T.text, marginTop:4 }}>{s.value}</div>
          </div>
        ))}
      </div>

      <Card>
        {/* Toolbar */}
        <div style={{ padding:"1rem 1.25rem", borderBottom:`1px solid ${T.border}`,
          display:"flex", gap:10, flexWrap:"wrap" }}>
          <div style={{ flex:1, minWidth:180, position:"relative" }}>
            <span style={{ position:"absolute", left:11, top:"50%",
              transform:"translateY(-50%)", pointerEvents:"none", color:T.muted }}>🔍</span>
            <input value={search} onChange={e=>setSearch(e.target.value)}
              placeholder="Search students…"
              style={{ width:"100%", height:38, border:`1.5px solid ${T.border}`,
                borderRadius:9, paddingLeft:34, fontSize:14, color:T.text,
                background:"#fff", outline:"none" }}
              onFocus={e=>e.target.style.borderColor=T.primaryMid}
              onBlur={e=>e.target.style.borderColor=T.border}
            />
          </div>
          <select value={filterStatus} onChange={e=>setFS(e.target.value)}
            style={{ height:38, border:`1.5px solid ${T.border}`, borderRadius:9,
              padding:"0 12px", fontSize:13, color:T.text, background:"#fff",
              cursor:"pointer", outline:"none" }}>
            <option value="all">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
          <Btn variant="ghost" size="sm" onClick={()=>exportToCSV(`${batch.name}_students`,
            ["#","Name","Email","Phone","Enrolled","Status"],
            filtered.map((s,i)=>[i+1,s.name,s.email,s.phone,s.enrollmentDate,s.status]))}>
            ⬇ CSV
          </Btn>
          <Btn variant="ghost" size="sm" onClick={()=>exportToPDF(`${batch.name} — Students`,
            ["#","Name","Email","Phone","Enrolled","Status"],
            filtered.map((s,i)=>[i+1,s.name,s.email,s.phone,s.enrollmentDate,s.status]))}>
            🖨 PDF
          </Btn>
          <Btn variant="ghost" size="sm" onClick={onRefresh}>↻</Btn>
        </div>

        {loading ? <Spinner /> : filtered.length===0 ? (
          <EmptyState icon="👤"
            title={search ? `No results for "${search}"` : "No students enrolled"}
            sub={isAdmin ? "Click \"Enroll Student\" to add the first student." : "No students in this batch yet."}
            action={isAdmin && !search && <Btn onClick={openAdd} style={{ marginTop:12 }}>➕ Enroll Student</Btn>}
          />
        ) : (
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
              <thead>
                <tr style={{ background:T.faint }}>
                  {["#","Name","Email","Phone","Enrolled","Status","Actions"].map(h=>(
                    <th key={h} style={{ padding:"10px 14px", textAlign:"left", fontSize:11,
                      color:T.muted, fontWeight:700, letterSpacing:".05em",
                      textTransform:"uppercase", borderBottom:`1px solid ${T.border}` }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((s,i)=>(
                  <tr key={s.id}
                    style={{ background:i%2===0?"#fff":T.faint, transition:"background .1s" }}
                    onMouseEnter={e=>e.currentTarget.style.background=T.primaryLight+"33"}
                    onMouseLeave={e=>e.currentTarget.style.background=i%2===0?"#fff":T.faint}
                  >
                    <td style={{ padding:"11px 14px", color:T.muted, fontWeight:600 }}>{i+1}</td>
                    <td style={{ padding:"11px 14px", fontWeight:600 }}>{s.name}</td>
                    <td style={{ padding:"11px 14px", color:T.textSub }}>{s.email}</td>
                    <td style={{ padding:"11px 14px", fontFamily:"monospace" }}>{s.phone}</td>
                    <td style={{ padding:"11px 14px", color:T.muted }}>{s.enrollmentDate}</td>
                    <td style={{ padding:"11px 14px" }}><StatusBadge status={s.status}/></td>
                    <td style={{ padding:"11px 14px" }}>
                      {isAdmin && (
                        <div style={{ display:"flex", gap:6 }}>
                          <Btn variant="success" size="sm" onClick={()=>openEdit(s)}>✏️</Btn>
                          <Btn variant="danger"  size="sm" onClick={()=>handleDelete(s)}>🗑️</Btn>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={modalOpen} onClose={close}
        title={editS ? "Edit Student" : "Enroll Student"} width={500}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          <div style={{ gridColumn:"1/-1" }}>
            <Input label="Full Name" placeholder="e.g. Rahul Sharma"
              value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} error={errors.name}/>
          </div>
          <Input label="Email" type="email"
            value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} error={errors.email}/>
          <Input label="Phone"
            value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))} error={errors.phone}/>
          <Input label="Enrollment Date" type="date"
            value={form.enrollmentDate} onChange={e=>setForm(f=>({...f,enrollmentDate:e.target.value}))} error={errors.date}/>
          <Select label="Status" value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>
            <option>Active</option><option>Inactive</option>
          </Select>
        </div>
        <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:16 }}>
          <Btn variant="ghost" onClick={close}>Cancel</Btn>
          <Btn onClick={handleSave} disabled={saving}>
            {saving?"Saving…":editS?"Save changes":"Enroll"}
          </Btn>
        </div>
      </Modal>
    </div>
  );
}