import { useState, useEffect } from "react";
import { T } from "../theme";
import { Card, Btn, Input, Modal, EmptyState, Spinner } from "../components/UI";
import { useApp } from "../AppContext";

const DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const DAY_SHORT = { Monday:"Mon",Tuesday:"Tue",Wednesday:"Wed",Thursday:"Thu",Friday:"Fri",Saturday:"Sat" };
const COLORS = [T.primary,T.accent,T.green,T.orange,T.purple,"#0891B2","#BE185D","#047857"];
const EMPTY = { day:"Monday",startTime:"09:00",endTime:"10:00",subject:"",teacher:"",room:"" };

export default function TimetablePage({ batches }) {
  const { addToast, role } = useApp();
  const isAdmin = role==="ADMIN";

  const [selectedBatch, setBatch] = useState("");
  const [timetable,     setTT]    = useState([]);
  const [loading,       setLoading]= useState(false);
  const [view,          setView]  = useState("grid"); // "grid"|"list"
  const [modal,         setModal] = useState(false);
  const [editEntry,     setEdit]  = useState(null);
  const [form,          setForm]  = useState(EMPTY);
  const [saving,        setSaving]= useState(false);

  useEffect(() => {
    if (!selectedBatch) return;
    setLoading(true);
    fetch(`http://localhost:8080/timetable/batch/${selectedBatch}`)
      .then(r=>r.json()).then(d=>setTT(Array.isArray(d)?d:[]))
      .catch(()=>setTT([]))
      .finally(()=>setLoading(false));
  }, [selectedBatch]);

  function openAdd()   { setEdit(null); setForm(EMPTY); setModal(true); }
  function openEdit(e) { setEdit(e); setForm({
    day:e.day, startTime:e.startTime, endTime:e.endTime,
    subject:e.subject, teacher:e.teacher, room:e.room||"",
  }); setModal(true); }
  function close() { setModal(false); setEdit(null); }

  async function handleSave() {
    if (!form.subject||!form.day) return;
    setSaving(true);
    const payload = { ...form, batchId:selectedBatch };
    try {
      if (editEntry) {
        await fetch(`http://localhost:8080/timetable/${editEntry.id}`,
          { method:"PUT", headers:{"Content-Type":"application/json"}, body:JSON.stringify(payload) });
        addToast("Updated!", "success");
      } else {
        await fetch("http://localhost:8080/timetable",
          { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(payload) });
        addToast("Class added!", "success");
      }
      close();
      const d = await fetch(`http://localhost:8080/timetable/batch/${selectedBatch}`).then(r=>r.json());
      setTT(Array.isArray(d)?d:[]);
    } catch { addToast("Failed.", "error"); }
    finally { setSaving(false); }
  }

  async function handleDelete(e) {
    if (!window.confirm(`Delete ${e.subject} on ${e.day}?`)) return;
    await fetch(`http://localhost:8080/timetable/${e.id}`,{ method:"DELETE" });
    setTT(p=>p.filter(x=>x.id!==e.id));
    addToast("Deleted.", "success");
  }

  // Group by day
  const byDay = {};
  DAYS.forEach(d => { byDay[d] = timetable.filter(t=>t.day===d).sort((a,b)=>a.startTime.localeCompare(b.startTime)); });

  // Subject → color map
  const subjects = [...new Set(timetable.map(t=>t.subject))];
  const colorMap = {};
  subjects.forEach((s,i) => { colorMap[s] = COLORS[i%COLORS.length]; });

  const batchName = batches.find(b=>b.id===selectedBatch)?.name||"";

  return (
    <div style={{ padding:"1.5rem", display:"flex", flexDirection:"column", gap:"1.25rem" }}>
      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:10 }}>
        <div>
          <h2 style={{ fontWeight:800, fontSize:22, color:T.text }}>🗓️ Timetable</h2>
          <p style={{ color:T.muted, fontSize:13 }}>Weekly class schedule per batch</p>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <Btn variant={view==="grid"?"primary":"ghost"} onClick={()=>setView("grid")} size="sm">⊞ Grid</Btn>
          <Btn variant={view==="list"?"primary":"ghost"} onClick={()=>setView("list")} size="sm">☰ List</Btn>
          {isAdmin && selectedBatch && <Btn onClick={openAdd}>➕ Add Class</Btn>}
        </div>
      </div>

      {/* Batch selector */}
      <Card style={{ padding:"1rem 1.25rem" }}>
        <div style={{ display:"flex", alignItems:"center", gap:12, flexWrap:"wrap" }}>
          <label style={{ fontSize:13, fontWeight:600, color:T.textSub }}>Select Batch:</label>
          <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
            {batches.map(b=>(
              <button key={b.id} onClick={()=>setBatch(b.id)} style={{
                padding:"6px 16px", borderRadius:20, border:"none", cursor:"pointer",
                fontWeight:600, fontSize:13, transition:"all .15s",
                background:selectedBatch===b.id?T.primary:T.faint,
                color:selectedBatch===b.id?"#fff":T.textSub,
              }}>{b.name}</button>
            ))}
          </div>
        </div>
      </Card>

      {!selectedBatch ? (
        <Card><EmptyState icon="🗓️" title="Select a batch" sub="Choose a batch above to view its timetable." /></Card>
      ) : loading ? <Card><Spinner /></Card> : timetable.length===0 ? (
        <Card><EmptyState icon="📅" title="No timetable yet"
          sub={isAdmin?"Click \"Add Class\" to build the timetable.":"No classes scheduled yet."}
          action={isAdmin&&<Btn onClick={openAdd} style={{ marginTop:12 }}>➕ Add First Class</Btn>}
        /></Card>
      ) : view==="grid" ? (
        /* Grid view */
        <Card style={{ overflowX:"auto" }}>
          <div style={{ padding:"1rem 1.25rem", borderBottom:`1px solid ${T.border}`,
            fontWeight:700, fontSize:15 }}>{batchName} — Weekly Schedule</div>
          <div style={{ display:"grid", gridTemplateColumns:`repeat(${DAYS.length},1fr)`,
            minWidth:720, padding:"0" }}>
            {DAYS.map(d=>(
              <div key={d} style={{ borderRight:`1px solid ${T.border}` }}>
                <div style={{ padding:"10px 8px", background:T.faint, textAlign:"center",
                  fontWeight:700, fontSize:12, color:T.textSub, borderBottom:`1px solid ${T.border}`,
                  letterSpacing:".05em", textTransform:"uppercase" }}>{DAY_SHORT[d]}</div>
                <div style={{ padding:"8px", display:"flex", flexDirection:"column", gap:6, minHeight:200 }}>
                  {byDay[d].map(e=>(
                    <div key={e.id}
                      onClick={()=>isAdmin&&openEdit(e)}
                      style={{
                        background:`${colorMap[e.subject]}18`,
                        border:`1.5px solid ${colorMap[e.subject]}44`,
                        borderLeft:`4px solid ${colorMap[e.subject]}`,
                        borderRadius:8, padding:"8px 10px",
                        cursor:isAdmin?"pointer":"default",
                        transition:"transform .15s",
                      }}
                      onMouseEnter={e=>isAdmin&&(e.currentTarget.style.transform="scale(1.02)")}
                      onMouseLeave={e=>e.currentTarget.style.transform="scale(1)"}
                    >
                      <div style={{ fontWeight:700, fontSize:12, color:colorMap[e.subject],
                        marginBottom:2, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>
                        {e.subject}
                      </div>
                      <div style={{ fontSize:11, color:T.muted }}>{e.startTime}–{e.endTime}</div>
                      {e.teacher && <div style={{ fontSize:11, color:T.textSub, marginTop:2 }}>👤 {e.teacher}</div>}
                      {e.room && <div style={{ fontSize:11, color:T.muted }}>📍 {e.room}</div>}
                      {isAdmin && (
                        <button onClick={ev=>{ev.stopPropagation();handleDelete(e);}}
                          style={{ marginTop:4, background:"none", border:"none", color:T.red,
                            fontSize:11, cursor:"pointer", padding:0, fontWeight:600 }}>✕ Remove</button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          {/* Legend */}
          <div style={{ padding:"10px 1.25rem", borderTop:`1px solid ${T.border}`,
            display:"flex", flexWrap:"wrap", gap:8 }}>
            {subjects.map(s=>(
              <div key={s} style={{ display:"flex", alignItems:"center", gap:5 }}>
                <span style={{ width:10, height:10, borderRadius:3, background:colorMap[s], display:"inline-block" }} />
                <span style={{ fontSize:12, color:T.textSub }}>{s}</span>
              </div>
            ))}
          </div>
        </Card>
      ) : (
        /* List view */
        <Card>
          <div style={{ overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
              <thead>
                <tr style={{ background:T.faint }}>
                  {["Day","Time","Subject","Teacher","Room","Actions"].map(h=>(
                    <th key={h} style={{ padding:"10px 14px", textAlign:"left", fontSize:11,
                      color:T.muted, fontWeight:700, letterSpacing:".05em",
                      textTransform:"uppercase", borderBottom:`1px solid ${T.border}` }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {DAYS.flatMap(day=>byDay[day].map((e,i)=>(
                  <tr key={e.id} style={{ background:i%2===0?"#fff":T.faint }}>
                    <td style={{ padding:"11px 14px", fontWeight:600 }}>{e.day}</td>
                    <td style={{ padding:"11px 14px", fontFamily:"monospace", color:T.muted }}>
                      {e.startTime}–{e.endTime}
                    </td>
                    <td style={{ padding:"11px 14px" }}>
                      <span style={{ background:`${colorMap[e.subject]}18`, color:colorMap[e.subject],
                        padding:"3px 10px", borderRadius:6, fontWeight:700, fontSize:12 }}>{e.subject}</span>
                    </td>
                    <td style={{ padding:"11px 14px", color:T.textSub }}>{e.teacher||"—"}</td>
                    <td style={{ padding:"11px 14px", color:T.muted }}>{e.room||"—"}</td>
                    <td style={{ padding:"11px 14px" }}>
                      {isAdmin && (
                        <div style={{ display:"flex", gap:6 }}>
                          <Btn variant="success" size="sm" onClick={()=>openEdit(e)}>✏️</Btn>
                          <Btn variant="danger"  size="sm" onClick={()=>handleDelete(e)}>🗑️</Btn>
                        </div>
                      )}
                    </td>
                  </tr>
                )))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Modal */}
      <Modal open={modal} onClose={close} title={editEntry?"Edit Class":"Add Class"} width={460}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          <div style={{ gridColumn:"1/-1" }}>
            <label style={{ fontSize:12, fontWeight:600, color:T.textSub, display:"block", marginBottom:5 }}>Day</label>
            <select value={form.day} onChange={e=>setForm(f=>({...f,day:e.target.value}))}
              style={{ width:"100%", height:40, border:`1.5px solid ${T.border}`, borderRadius:9,
                padding:"0 12px", fontSize:14, color:T.text, background:"#fff", outline:"none" }}>
              {DAYS.map(d=><option key={d}>{d}</option>)}
            </select>
          </div>
          <Input label="Start Time" type="time" value={form.startTime}
            onChange={e=>setForm(f=>({...f,startTime:e.target.value}))} />
          <Input label="End Time" type="time" value={form.endTime}
            onChange={e=>setForm(f=>({...f,endTime:e.target.value}))} />
          <div style={{ gridColumn:"1/-1" }}>
            <Input label="Subject *" placeholder="e.g. Java Programming"
              value={form.subject} onChange={e=>setForm(f=>({...f,subject:e.target.value}))} />
          </div>
          <Input label="Teacher" placeholder="Teacher name"
            value={form.teacher} onChange={e=>setForm(f=>({...f,teacher:e.target.value}))} />
          <Input label="Room / Location" placeholder="e.g. Lab 1, Room 201"
            value={form.room} onChange={e=>setForm(f=>({...f,room:e.target.value}))} />
        </div>
        <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:16 }}>
          <Btn variant="ghost" onClick={close}>Cancel</Btn>
          <Btn onClick={handleSave} disabled={saving||!form.subject}>
            {saving?"Saving…":editEntry?"Update":"Add Class"}
          </Btn>
        </div>
      </Modal>
    </div>
  );
}