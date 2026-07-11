import { useState } from "react";
import { T } from "../theme";
import { Card, Btn, Input, Modal, EmptyState, Spinner, Badge } from "../components/UI";
import { exportToPDF, exportToCSV } from "../utils/export";
import { useApp } from "../AppContext";

export default function BatchesPage({ batches, loading, onRefresh, setPage, setSelectedBatch, api }) {
  const { addToast, addNotif, role } = useApp();
  const isAdmin = role === "ADMIN";

  const [search, setSearch]     = useState("");
  const [sortBy, setSortBy]     = useState("default");
  const [modalOpen, setModal]   = useState(false);
  const [editBatch, setEdit]    = useState(null);
  const [form, setForm]         = useState({ name:"", fees:"" });
  const [errors, setErrors]     = useState({});
  const [saving, setSaving]     = useState(false);

  function openAdd()  { setEdit(null); setForm({ name:"", fees:"" }); setErrors({}); setModal(true); }
  function openEdit(b){ setEdit(b);    setForm({ name:b.name, fees:String(b.fees) }); setErrors({}); setModal(true); }
  function closeModal(){ setModal(false); setEdit(null); }

  function validate() {
    const e = {};
    if (!form.name.trim())                          e.name = "Batch name is required.";
    if (!form.fees || isNaN(form.fees) || +form.fees < 0) e.fees = "Enter a valid fees amount.";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSave() {
    if (!validate()) return;
    setSaving(true);
    try {
      if (editBatch) {
        await api.updateBatch(editBatch.id, { name:form.name.trim(), fees:parseInt(form.fees) });
        addToast("Batch updated!", "success");
        addNotif(`Batch "${form.name}" was updated.`, "success");
      } else {
        await api.createBatch({ name:form.name.trim(), fees:parseInt(form.fees) });
        addToast("Batch created!", "success");
        addNotif(`New batch "${form.name}" created.`, "info");
      }
      closeModal();
      onRefresh();
    } catch { addToast("Request failed.", "error"); }
    finally { setSaving(false); }
  }

  async function handleDelete(b) {
    if (!window.confirm(`Delete batch "${b.name}"?\nThis will NOT delete its students.`)) return;
    try {
      await api.deleteBatch(b.id);
      addToast("Batch deleted.", "success");
      addNotif(`Batch "${b.name}" was deleted.`, "warning");
      onRefresh();
    } catch { addToast("Delete failed.", "error"); }
  }

  const filtered = batches
    .filter(b => b.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a,b) => {
      if (sortBy==="name-asc")  return a.name.localeCompare(b.name);
      if (sortBy==="name-desc") return b.name.localeCompare(a.name);
      if (sortBy==="fees-asc")  return a.fees - b.fees;
      if (sortBy==="fees-desc") return b.fees - a.fees;
      return 0;
    });

  function doExportPDF() {
    exportToPDF("EduTrack — Batches",
      ["#","Batch Name","Fees (₹)","Batch ID"],
      filtered.map((b,i) => [i+1, b.name, b.fees.toLocaleString("en-IN"), b.id])
    );
  }
  function doExportCSV() {
    exportToCSV("edutrack_batches",
      ["#","Batch Name","Fees","ID"],
      filtered.map((b,i) => [i+1, b.name, b.fees, b.id])
    );
  }

  return (
    <div style={{ padding:"1.5rem", display:"flex", flexDirection:"column", gap:"1.25rem" }}>

      {/* Page header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:10 }}>
        <div>
          <h2 style={{ fontWeight:800, fontSize:22, color:T.text }}>Batches</h2>
          <p style={{ color:T.muted, fontSize:13, marginTop:2 }}>Manage all training batches</p>
        </div>
        {isAdmin && <Btn onClick={openAdd} size="md">➕ Add Batch</Btn>}
      </div>

      {/* Table card */}
      <Card>
        {/* Toolbar */}
        <div style={{ padding:"1rem 1.25rem", borderBottom:`1px solid ${T.border}`,
          display:"flex", gap:10, flexWrap:"wrap", alignItems:"center" }}>
          <div style={{ flex:1, minWidth:180, position:"relative" }}>
            <span style={{ position:"absolute", left:11, top:"50%", transform:"translateY(-50%)",
              pointerEvents:"none", color:T.muted }}>🔍</span>
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search batches…"
              style={{ width:"100%", height:38, border:`1.5px solid ${T.border}`,
                borderRadius:9, paddingLeft:34, paddingRight:12, fontSize:14,
                color:T.text, background:"#fff", outline:"none" }}
              onFocus={e => e.target.style.borderColor=T.primaryMid}
              onBlur={e => e.target.style.borderColor=T.border}
            />
          </div>
          <select value={sortBy} onChange={e => setSortBy(e.target.value)}
            style={{ height:38, border:`1.5px solid ${T.border}`, borderRadius:9,
              padding:"0 12px", fontSize:13, color:T.text, background:"#fff",
              cursor:"pointer", outline:"none", minWidth:160 }}>
            <option value="default">Sort: Default</option>
            <option value="name-asc">Name A→Z</option>
            <option value="name-desc">Name Z→A</option>
            <option value="fees-asc">Fees Low→High</option>
            <option value="fees-desc">Fees High→Low</option>
          </select>
          <Btn variant="ghost" onClick={doExportCSV} size="sm">⬇ CSV</Btn>
          <Btn variant="ghost" onClick={doExportPDF} size="sm">🖨 PDF</Btn>
          <Btn variant="ghost" onClick={onRefresh}   size="sm">↻ Refresh</Btn>
        </div>

        {/* Count bar */}
        <div style={{ padding:"8px 1.25rem", background:T.faint,
          borderBottom:`1px solid ${T.border}`, fontSize:12, color:T.muted,
          display:"flex", justifyContent:"space-between" }}>
          <span>Showing <strong>{filtered.length}</strong> of <strong>{batches.length}</strong> batches</span>
          <span>Total fees potential: <strong>₹{filtered.reduce((s,b)=>s+b.fees,0).toLocaleString("en-IN")}</strong></span>
        </div>

        {loading ? <Spinner /> : filtered.length === 0 ? (
          <EmptyState icon="🎓"
            title={search ? `No results for "${search}"` : "No batches yet"}
            sub={search ? "Try a different search term." : "Create your first batch to get started."}
            action={isAdmin && !search && <Btn onClick={openAdd} style={{ marginTop:12 }}>➕ Add First Batch</Btn>}
          />
        ) : (
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", fontSize:14 }}>
              <thead>
                <tr style={{ background:T.faint }}>
                  {["#","Batch Name","Fees","Actions"].map(h => (
                    <th key={h} style={{ padding:"10px 16px", textAlign:"left",
                      fontSize:11, color:T.muted, fontWeight:700,
                      letterSpacing:".06em", textTransform:"uppercase",
                      borderBottom:`1px solid ${T.border}` }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((b,i) => (
                  <tr key={b.id}
                    style={{ background: i%2===0?"#fff":T.faint, transition:"background .1s" }}
                    onMouseEnter={e=>e.currentTarget.style.background=T.primaryLight+"44"}
                    onMouseLeave={e=>e.currentTarget.style.background=i%2===0?"#fff":T.faint}
                  >
                    <td style={{ padding:"13px 16px", color:T.muted, fontWeight:600, width:40 }}>{i+1}</td>
                    <td style={{ padding:"13px 16px" }}>
                      <div style={{ fontWeight:600, fontSize:15, color:T.text }}>{b.name}</div>
                      <div style={{ fontSize:11, color:T.muted, fontFamily:"monospace", marginTop:2 }}>
                        {b.id?.substring(0,16)}…
                      </div>
                    </td>
                    <td style={{ padding:"13px 16px" }}>
                      <span style={{ background:T.greenLight, color:T.green,
                        padding:"4px 12px", borderRadius:8, fontWeight:700, fontSize:14 }}>
                        ₹{b.fees.toLocaleString("en-IN")}
                      </span>
                    </td>
                    <td style={{ padding:"13px 16px" }}>
                      <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                        <Btn variant="purple" size="sm" onClick={() => {
                          setSelectedBatch(b); setPage("batchStudents");
                        }}>👥 Students</Btn>
                        {isAdmin && <>
                          <Btn variant="success" size="sm" onClick={() => openEdit(b)}>✏️ Edit</Btn>
                          <Btn variant="danger"  size="sm" onClick={() => handleDelete(b)}>🗑️ Delete</Btn>
                        </>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Add/Edit Modal */}
      <Modal open={modalOpen} onClose={closeModal} title={editBatch ? "Edit Batch" : "Add New Batch"}>
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <Input label="Batch Name" placeholder="e.g. Java Full Stack"
            value={form.name} onChange={e => setForm(f=>({...f,name:e.target.value}))}
            error={errors.name} />
          <Input label="Fees (₹)" type="number" placeholder="e.g. 35000" min="0"
            value={form.fees} onChange={e => setForm(f=>({...f,fees:e.target.value}))}
            error={errors.fees} />
          <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:4 }}>
            <Btn variant="ghost" onClick={closeModal}>Cancel</Btn>
            <Btn onClick={handleSave} disabled={saving}>
              {saving ? "Saving…" : editBatch ? "Save changes" : "Create batch"}
            </Btn>
          </div>
        </div>
      </Modal>
    </div>
  );
}