import { useState, useEffect } from "react";
import { T } from "../theme";
import { Card, Btn, Input, Modal, EmptyState, Spinner } from "../components/UI";
import { useApp } from "../AppContext";

const PRIORITY_STYLE = {
  URGENT: { bg:"#FEE2E2", color:"#991B1B", label:"🔴 Urgent",  border:"#FCA5A5" },
  HIGH:   { bg:"#FEF3C7", color:"#92400E", label:"🟠 High",    border:"#FCD34D" },
  NORMAL: { bg:T.primaryLight, color:T.primaryDark, label:"🔵 Normal", border:"#93C5FD" },
  LOW:    { bg:T.faint,   color:T.muted,   label:"⚪ Low",     border:T.border  },
};
const EMPTY_FORM = { title:"", content:"", priority:"NORMAL", targetRole:"ALL", targetBatchId:"" };

export default function NoticeBoardPage({ batches, userRole }) {
  const { addToast, role } = useApp();
  const isAdmin = role==="ADMIN";

  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal,   setModal]   = useState(false);
  const [editN,   setEdit]    = useState(null);
  const [form,    setForm]    = useState(EMPTY_FORM);
  const [saving,  setSaving]  = useState(false);
  const [filter,  setFilter]  = useState("ALL");
  const [expand,  setExpand]  = useState(null);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    try {
      const d = await fetch("http://localhost:8080/notices").then(r=>r.json());
      setNotices(Array.isArray(d)?d:[]);
    } catch { setNotices([]); }
    finally { setLoading(false); }
  }

  function openAdd()   { setEdit(null); setForm(EMPTY_FORM); setModal(true); }
  function openEdit(n) { setEdit(n); setForm({
    title:n.title, content:n.content, priority:n.priority,
    targetRole:n.targetRole, targetBatchId:n.targetBatchId||"",
  }); setModal(true); }
  function close() { setModal(false); setEdit(null); }

  async function handleSave() {
    if (!form.title||!form.content) return;
    setSaving(true);
    const payload = { ...form, postedBy:role,
      postedDate:new Date().toISOString().slice(0,10) };
    try {
      if (editN) {
        await fetch(`http://localhost:8080/notices/${editN.id}`,
          { method:"PUT", headers:{"Content-Type":"application/json"}, body:JSON.stringify(payload) });
        addToast("Notice updated!", "success");
      } else {
        await fetch("http://localhost:8080/notices",
          { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(payload) });
        addToast("Notice posted!", "success");
      }
      close(); load();
    } catch { addToast("Failed.", "error"); }
    finally { setSaving(false); }
  }

  async function handleDelete(n) {
    if (!window.confirm(`Delete notice "${n.title}"?`)) return;
    await fetch(`http://localhost:8080/notices/${n.id}`,{ method:"DELETE" });
    addToast("Notice removed.", "success");
    load();
  }

  const filtered = notices.filter(n =>
    filter==="ALL" || n.priority===filter || n.targetRole===filter
  ).sort((a,b)=>{
    const order = { URGENT:0, HIGH:1, NORMAL:2, LOW:3 };
    return (order[a.priority]||2)-(order[b.priority]||2);
  });

  const urgent = notices.filter(n=>n.priority==="URGENT"||n.priority==="HIGH").length;

  return (
    <div style={{ padding:"1.5rem", display:"flex", flexDirection:"column", gap:"1.25rem" }}>
      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:10 }}>
        <div>
          <h2 style={{ fontWeight:800, fontSize:22, color:T.text }}>
            📢 Notice Board
            {urgent>0 && <span style={{ background:T.redLight, color:T.red,
              fontSize:12, padding:"2px 10px", borderRadius:20, fontWeight:700, marginLeft:8 }}>
              {urgent} urgent
            </span>}
          </h2>
          <p style={{ color:T.muted, fontSize:13 }}>Announcements and important notices</p>
        </div>
        {isAdmin && <Btn onClick={openAdd}>📢 Post Notice</Btn>}
      </div>

      {/* Filter tabs */}
      <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
        {[
          { key:"ALL",    label:"All Notices" },
          { key:"URGENT", label:"🔴 Urgent"   },
          { key:"HIGH",   label:"🟠 High"     },
          { key:"STUDENT",label:"👤 Students" },
          { key:"PARENT", label:"👨‍👩‍👦 Parents"  },
          { key:"TEACHER",label:"👩‍🏫 Teachers" },
        ].map(f=>(
          <button key={f.key} onClick={()=>setFilter(f.key)} style={{
            padding:"6px 16px", borderRadius:20, border:"none", cursor:"pointer",
            fontWeight:600, fontSize:13, transition:"all .15s",
            background:filter===f.key?T.primary:T.faint,
            color:filter===f.key?"#fff":T.textSub,
          }}>{f.label}</button>
        ))}
      </div>

      {loading ? <Card><Spinner /></Card> : filtered.length===0 ? (
        <Card><EmptyState icon="📢" title="No notices"
          sub={isAdmin?"Post your first notice to get started.":"No notices for you right now."}
          action={isAdmin&&<Btn onClick={openAdd} style={{ marginTop:12 }}>📢 Post Notice</Btn>}
        /></Card>
      ) : (
        <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
          {filtered.map(n => {
            const ps = PRIORITY_STYLE[n.priority]||PRIORITY_STYLE.NORMAL;
            const isExpanded = expand===n.id;
            const batch = batches.find(b=>b.id===n.targetBatchId);
            return (
              <div key={n.id} style={{
                background:"#fff", border:`1.5px solid ${ps.border}`,
                borderLeft:`5px solid ${ps.color.replace("91B","primary")||ps.border}`,
                borderRadius:14, overflow:"hidden",
                boxShadow:n.priority==="URGENT"?"0 4px 12px rgba(220,38,38,.1)":T.shadow,
                transition:"box-shadow .2s",
              }}>
                <div style={{ padding:"14px 1.25rem", background:ps.bg,
                  display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:12 }}>
                  <div style={{ flex:1 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap", marginBottom:4 }}>
                      <span style={{ fontWeight:800, fontSize:15, color:T.text }}>{n.title}</span>
                      <span style={{ background:ps.bg, color:ps.color,
                        border:`1px solid ${ps.border}`, fontSize:11,
                        padding:"2px 8px", borderRadius:20, fontWeight:700 }}>{ps.label}</span>
                      {n.targetRole!=="ALL" && (
                        <span style={{ background:T.purpleLight, color:T.purple,
                          fontSize:11, padding:"2px 8px", borderRadius:20, fontWeight:600 }}>
                          For {n.targetRole}s
                        </span>
                      )}
                      {batch && (
                        <span style={{ background:T.primaryLight, color:T.primary,
                          fontSize:11, padding:"2px 8px", borderRadius:20, fontWeight:600 }}>
                          {batch.name}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize:12, color:T.muted }}>
                      Posted by <strong>{n.postedBy}</strong> · {n.postedDate}
                    </div>
                  </div>
                  <div style={{ display:"flex", gap:6, flexShrink:0 }}>
                    <button onClick={()=>setExpand(isExpanded?null:n.id)} style={{
                      background:"rgba(0,0,0,.06)", border:"none", borderRadius:6,
                      padding:"5px 10px", cursor:"pointer", fontSize:12, fontWeight:600, color:T.textSub,
                    }}>{isExpanded?"▲ Hide":"▼ Show"}</button>
                    {isAdmin && <>
                      <Btn variant="ghost" size="sm" onClick={()=>openEdit(n)}>✏️</Btn>
                      <Btn variant="danger" size="sm" onClick={()=>handleDelete(n)}>🗑️</Btn>
                    </>}
                  </div>
                </div>
                {isExpanded && (
                  <div style={{ padding:"1.25rem", fontSize:14, color:T.text,
                    lineHeight:1.7, whiteSpace:"pre-wrap", borderTop:`1px solid ${ps.border}` }}>
                    {n.content}
                  </div>
                )}
                {!isExpanded && (
                  <div style={{ padding:"12px 1.25rem", fontSize:13, color:T.textSub,
                    overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                    {n.content}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      <Modal open={modal} onClose={close} title={editN?"Edit Notice":"Post New Notice"} width={520}>
        <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
          <Input label="Title *" placeholder="e.g. Fee submission deadline"
            value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} />
          <div>
            <label style={{ fontSize:12, fontWeight:600, color:T.textSub, display:"block", marginBottom:5 }}>Content *</label>
            <textarea value={form.content} onChange={e=>setForm(f=>({...f,content:e.target.value}))}
              placeholder="Write the full notice content here…"
              rows={5} style={{ width:"100%", border:`1.5px solid ${T.border}`, borderRadius:9,
                padding:"10px 12px", fontSize:14, color:T.text, background:"#fff",
                outline:"none", resize:"vertical", fontFamily:"inherit" }} />
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            <div>
              <label style={{ fontSize:12, fontWeight:600, color:T.textSub, display:"block", marginBottom:5 }}>Priority</label>
              <select value={form.priority} onChange={e=>setForm(f=>({...f,priority:e.target.value}))}
                style={{ width:"100%", height:40, border:`1.5px solid ${T.border}`, borderRadius:9,
                  padding:"0 12px", fontSize:14, color:T.text, background:"#fff", outline:"none" }}>
                <option value="LOW">⚪ Low</option>
                <option value="NORMAL">🔵 Normal</option>
                <option value="HIGH">🟠 High</option>
                <option value="URGENT">🔴 Urgent</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize:12, fontWeight:600, color:T.textSub, display:"block", marginBottom:5 }}>Audience</label>
              <select value={form.targetRole} onChange={e=>setForm(f=>({...f,targetRole:e.target.value}))}
                style={{ width:"100%", height:40, border:`1.5px solid ${T.border}`, borderRadius:9,
                  padding:"0 12px", fontSize:14, color:T.text, background:"#fff", outline:"none" }}>
                <option value="ALL">Everyone</option>
                <option value="STUDENT">Students only</option>
                <option value="PARENT">Parents only</option>
                <option value="TEACHER">Teachers only</option>
              </select>
            </div>
          </div>
          <div>
            <label style={{ fontSize:12, fontWeight:600, color:T.textSub, display:"block", marginBottom:5 }}>
              Specific Batch (optional)
            </label>
            <select value={form.targetBatchId} onChange={e=>setForm(f=>({...f,targetBatchId:e.target.value}))}
              style={{ width:"100%", height:40, border:`1.5px solid ${T.border}`, borderRadius:9,
                padding:"0 12px", fontSize:14, color:T.text, background:"#fff", outline:"none" }}>
              <option value="">All Batches</option>
              {batches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
        </div>
        <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:16 }}>
          <Btn variant="ghost" onClick={close}>Cancel</Btn>
          <Btn onClick={handleSave} disabled={saving||!form.title||!form.content}>
            {saving?"Posting…":editN?"Update Notice":"Post Notice"}
          </Btn>
        </div>
      </Modal>
    </div>
  );
}