import { useState, useEffect } from "react";
import { T } from "../theme";
import { Card, Btn, Input, Select, Modal, EmptyState, Spinner, StatusBadge } from "../components/UI";
import { exportToPDF, exportToCSV } from "../utils/export";
import { useApp } from "../AppContext";

const EMPTY_FORM = { name:"", email:"", phone:"", enrollmentDate:"", status:"Active", batchId:"" };

export default function StudentsPage({ batches, allStudents, loading, onRefresh, batchFilter, api }) {
  const { addToast, addNotif, role } = useApp();
  const isAdmin = role === "ADMIN";

  const [search, setSearch]     = useState("");
  const [filterBatch, setFilterBatch] = useState(batchFilter || "all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [modalOpen, setModal]   = useState(false);
  const [editStudent, setEdit]  = useState(null);
  const [form, setForm]         = useState(EMPTY_FORM);
  const [errors, setErrors]     = useState({});
  const [saving, setSaving]     = useState(false);

  useEffect(() => { if (batchFilter) setFilterBatch(batchFilter); }, [batchFilter]);

  function openAdd()  { setEdit(null); setForm(EMPTY_FORM); setErrors({}); setModal(true); }
  function openEdit(s){ setEdit(s); setForm({ name:s.name, email:s.email, phone:s.phone,
    enrollmentDate:s.enrollmentDate, status:s.status, batchId:s.batchId }); setErrors({}); setModal(true); }
  function closeModal(){ setModal(false); setEdit(null); }

  function validate() {
    const e = {};
    if (!form.name.trim())   e.name  = "Name is required.";
    if (!form.email.includes("@")) e.email = "Valid email required.";
    if (form.phone.length < 10)    e.phone = "10-digit phone required.";
    if (!form.enrollmentDate)      e.date  = "Enrollment date required.";
    if (!form.batchId)             e.batch = "Please select a batch.";
    setErrors(e); return Object.keys(e).length === 0;
  }

  async function handleSave() {
    if (!validate()) return;
    setSaving(true);
    try {
      if (editStudent) {
        await api.updateStudent(editStudent.id, form);
        addToast("Student updated!", "success");
        addNotif(`Student "${form.name}" was updated.`, "success");
      } else {
        await api.createStudent(form);
        addToast("Student enrolled!", "success");
        addNotif(`"${form.name}" enrolled in ${batches.find(b=>b.id===form.batchId)?.name}.`, "info");
      }
      closeModal(); onRefresh();
    } catch { addToast("Request failed.", "error"); }
    finally { setSaving(false); }
  }

  async function handleDelete(s) {
    if (!window.confirm(`Remove "${s.name}"?`)) return;
    try {
      await api.deleteStudent(s.id);
      addToast("Student removed.", "success");
      addNotif(`Student "${s.name}" was removed.`, "warning");
      onRefresh();
    } catch { addToast("Delete failed.", "error"); }
  }

  const filtered = allStudents
    .filter(s => {
      const q = search.toLowerCase();
      return s.name.toLowerCase().includes(q) ||
             s.email.toLowerCase().includes(q) ||
             s.phone.includes(q);
    })
    .filter(s => filterBatch === "all" || s.batchId === filterBatch)
    .filter(s => filterStatus === "all" || s.status === filterStatus);

  const activeCount   = allStudents.filter(s=>s.status==="Active").length;
  const inactiveCount = allStudents.length - activeCount;

  function doExportPDF() {
    exportToPDF("EduTrack — Students",
      ["#","Name","Email","Phone","Batch","Enrolled","Status"],
      filtered.map((s,i) => [
        i+1, s.name, s.email, s.phone,
        batches.find(b=>b.id===s.batchId)?.name||"—",
        s.enrollmentDate, s.status,
      ])
    );
  }
  function doExportCSV() {
    exportToCSV("edutrack_students",
      ["#","Name","Email","Phone","Batch","Enrolled","Status"],
      filtered.map((s,i) => [
        i+1, s.name, s.email, s.phone,
        batches.find(b=>b.id===s.batchId)?.name||"—",
        s.enrollmentDate, s.status,
      ])
    );
  }

  return (
    <div style={{ padding:"1.5rem", display:"flex", flexDirection:"column", gap:"1.25rem" }}>

      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:10 }}>
        <div>
          <h2 style={{ fontWeight:800, fontSize:22, color:T.text }}>Students</h2>
          <p style={{ color:T.muted, fontSize:13, marginTop:2 }}>
            {allStudents.length} total · {activeCount} active · {inactiveCount} inactive
          </p>
        </div>
        {isAdmin && <Btn onClick={openAdd}>➕ Enroll Student</Btn>}
      </div>

      {/* Mini stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))", gap:10 }}>
        {[
          { label:"Total", value:allStudents.length, color:T.primary,     bg:T.primaryLight, filter:"all" },
          { label:"Active", value:activeCount,        color:T.green,       bg:T.greenLight,   filter:"Active" },
          { label:"Inactive", value:inactiveCount,    color:T.muted,       bg:T.faint,        filter:"Inactive" },
        ].map(s => (
          <div key={s.label} onClick={() => setFilterStatus(filterStatus===s.filter?"all":s.filter)}
            style={{ background:filterStatus===s.filter ? s.bg : T.card,
              border:`1.5px solid ${filterStatus===s.filter ? s.color : T.border}`,
              borderRadius:12, padding:"12px 16px", cursor:"pointer",
              transition:"all .15s", boxShadow:T.shadow }}>
            <div style={{ fontSize:11, color:s.color, fontWeight:700,
              textTransform:"uppercase", letterSpacing:".06em" }}>{s.label}</div>
            <div style={{ fontSize:22, fontWeight:800, color:T.text, marginTop:4 }}>{s.value}</div>
          </div>
        ))}
      </div>

      {/* Table */}
      <Card>
        {/* Toolbar */}
        <div style={{ padding:"1rem 1.25rem", borderBottom:`1px solid ${T.border}`,
          display:"flex", gap:10, flexWrap:"wrap", alignItems:"center" }}>
          <div style={{ flex:1, minWidth:180, position:"relative" }}>
            <span style={{ position:"absolute", left:11, top:"50%",
              transform:"translateY(-50%)", pointerEvents:"none", color:T.muted }}>🔍</span>
            <input value={search} onChange={e=>setSearch(e.target.value)}
              placeholder="Search by name, email, phone…"
              style={{ width:"100%", height:38, border:`1.5px solid ${T.border}`,
                borderRadius:9, paddingLeft:34, fontSize:14,
                color:T.text, background:"#fff", outline:"none" }}
              onFocus={e=>e.target.style.borderColor=T.primaryMid}
              onBlur={e=>e.target.style.borderColor=T.border}
            />
          </div>
          <select value={filterBatch} onChange={e=>setFilterBatch(e.target.value)}
            style={{ height:38, border:`1.5px solid ${T.border}`, borderRadius:9,
              padding:"0 12px", fontSize:13, color:T.text, background:"#fff",
              cursor:"pointer", outline:"none", minWidth:160 }}>
            <option value="all">All Batches</option>
            {batches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <Btn variant="ghost" onClick={doExportCSV} size="sm">⬇ CSV</Btn>
          <Btn variant="ghost" onClick={doExportPDF} size="sm">🖨 PDF</Btn>
          <Btn variant="ghost" onClick={onRefresh}   size="sm">↻ Refresh</Btn>
        </div>

        <div style={{ padding:"8px 1.25rem", background:T.faint,
          borderBottom:`1px solid ${T.border}`, fontSize:12, color:T.muted }}>
          Showing <strong>{filtered.length}</strong> of <strong>{allStudents.length}</strong> students
        </div>

        {loading ? <Spinner /> : filtered.length === 0 ? (
          <EmptyState icon="👥"
            title={search ? `No results for "${search}"` : "No students yet"}
            sub={search ? "Try a different search term." : "Enroll your first student to get started."}
            action={isAdmin && !search && <Btn onClick={openAdd} style={{ marginTop:12 }}>➕ Enroll Student</Btn>}
          />
        ) : (
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
              <thead>
                <tr style={{ background:T.faint }}>
                  {["#","Name","Email","Phone","Batch","Enrolled","Status","Actions"].map(h=>(
                    <th key={h} style={{ padding:"10px 14px", textAlign:"left", fontSize:11,
                      color:T.muted, fontWeight:700, letterSpacing:".05em",
                      textTransform:"uppercase", borderBottom:`1px solid ${T.border}` }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((s,i) => {
                  const batch = batches.find(b=>b.id===s.batchId);
                  return (
                    <tr key={s.id}
                      style={{ background:i%2===0?"#fff":T.faint, transition:"background .1s" }}
                      onMouseEnter={e=>e.currentTarget.style.background=T.primaryLight+"33"}
                      onMouseLeave={e=>e.currentTarget.style.background=i%2===0?"#fff":T.faint}
                    >
                      <td style={{ padding:"11px 14px", color:T.muted, fontWeight:600, width:36 }}>{i+1}</td>
                      <td style={{ padding:"11px 14px", fontWeight:600 }}>{s.name}</td>
                      <td style={{ padding:"11px 14px", color:T.textSub }}>{s.email}</td>
                      <td style={{ padding:"11px 14px", fontFamily:"monospace", color:T.textSub }}>{s.phone}</td>
                      <td style={{ padding:"11px 14px" }}>
                        {batch ? (
                          <span style={{ background:T.primaryLight, color:T.primary,
                            fontSize:11, padding:"3px 8px", borderRadius:6, fontWeight:600 }}>
                            {batch.name}
                          </span>
                        ) : "—"}
                      </td>
                      <td style={{ padding:"11px 14px", color:T.muted }}>{s.enrollmentDate}</td>
                      <td style={{ padding:"11px 14px" }}><StatusBadge status={s.status} /></td>
                      <td style={{ padding:"11px 14px" }}>
                        {isAdmin && (
                          <div style={{ display:"flex", gap:6 }}>
                            <Btn variant="success" size="sm" onClick={()=>openEdit(s)}>✏️</Btn>
                            <Btn variant="danger"  size="sm" onClick={()=>handleDelete(s)}>🗑️</Btn>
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
        title={editStudent ? "Edit Student" : "Enroll New Student"} width={540}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          <div style={{ gridColumn:"1/-1" }}>
            <Input label="Full Name" placeholder="e.g. Vaibhav Patil"
              value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}
              error={errors.name} />
          </div>
          <Input label="Email" type="email" placeholder="email@example.com"
            value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))}
            error={errors.email} />
          <Input label="Phone" placeholder="10-digit number"
            value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))}
            error={errors.phone} />
          <Input label="Enrollment Date" type="date"
            value={form.enrollmentDate} onChange={e=>setForm(f=>({...f,enrollmentDate:e.target.value}))}
            error={errors.date} />
          <Select label="Status" value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>
            <option>Active</option>
            <option>Inactive</option>
          </Select>
          <div style={{ gridColumn:"1/-1" }}>
            <Select label="Batch" value={form.batchId} onChange={e=>setForm(f=>({...f,batchId:e.target.value}))}
              error={errors.batch}>
              <option value="">— Select a batch —</option>
              {batches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}
            </Select>
            {errors.batch && <span style={{ fontSize:11, color:T.red }}>{errors.batch}</span>}
          </div>
        </div>
        <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:16 }}>
          <Btn variant="ghost" onClick={closeModal}>Cancel</Btn>
          <Btn onClick={handleSave} disabled={saving}>
            {saving ? "Saving…" : editStudent ? "Save changes" : "Enroll student"}
          </Btn>
        </div>
      </Modal>
    </div>
  );
}