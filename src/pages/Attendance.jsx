import { useState, useEffect } from "react";
import { T } from "../theme";
import { Card, Btn, EmptyState, Spinner, StatusBadge } from "../components/UI";
import { exportToPDF, exportToCSV } from "../utils/export";
import { useApp } from "../AppContext";

const STATUS_COLORS = {
  Present: { bg:T.greenLight,   color:T.green,  dot:T.green  },
  Absent:  { bg:T.redLight,     color:T.red,    dot:T.red    },
  Leave:   { bg:T.orangeLight,  color:T.orange, dot:T.orange },
};

export default function AttendancePage({ batches, api }) {
  const { addToast, addNotif, role } = useApp();
  const canMark = role === "ADMIN" || role === "TEACHER";

  const [selectedBatch, setBatch] = useState("");
  const [date,          setDate]  = useState(new Date().toISOString().slice(0,10));
  const [students,      setStudents] = useState([]);
  const [existing,      setExisting] = useState([]);   // already marked today
  const [attendance,    setAttendance] = useState({});  // studentId → status
  const [loading,       setLoading] = useState(false);
  const [saving,        setSaving]  = useState(false);
  const [viewMode,      setViewMode] = useState("mark"); // "mark" | "history"
  const [history,       setHistory] = useState([]);
  const [loadingHist,   setLoadingHist] = useState(false);

  // load students when batch changes
  useEffect(() => {
    if (!selectedBatch) { setStudents([]); return; }
    api.getStudentsByBatch(selectedBatch).then(d => setStudents(Array.isArray(d) ? d : []));
  }, [selectedBatch]);

  // load existing attendance when batch/date changes
  useEffect(() => {
    if (!selectedBatch || !date) return;
    setLoading(true);
    fetch(`http://localhost:8080/attendance/batch/${selectedBatch}/date/${date}`)
      .then(r => r.json()).then(data => {
        setExisting(Array.isArray(data) ? data : []);
        const map = {};
        (Array.isArray(data) ? data : []).forEach(a => { map[a.studentId] = a.status; });
        setAttendance(map);
      }).catch(() => {}).finally(() => setLoading(false));
  }, [selectedBatch, date]);

  // load history
  useEffect(() => {
    if (viewMode !== "history" || !selectedBatch) return;
    setLoadingHist(true);
    fetch(`http://localhost:8080/attendance/batch/${selectedBatch}`)
      .then(r => r.json()).then(data => setHistory(Array.isArray(data) ? data : []))
      .catch(() => {}).finally(() => setLoadingHist(false));
  }, [viewMode, selectedBatch]);

  function setAll(status) {
    const map = {};
    students.forEach(s => { map[s.id] = status; });
    setAttendance(map);
  }

  async function handleSave() {
    if (!selectedBatch || !date) return;
    setSaving(true);
    try {
      const entries = students.map(s => ({
        studentId: s.id,
        batchId:   selectedBatch,
        date,
        status:    attendance[s.id] || "Absent",
        markedBy:  role,
      }));
      await fetch("http://localhost:8080/attendance/bulk", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify(entries),
      });
      addToast("Attendance saved!", "success");
      addNotif(`Attendance marked for ${date}.`, "success");
    } catch { addToast("Failed to save.", "error"); }
    finally { setSaving(false); }
  }

  // Stats
  const total   = students.length;
  const present = Object.values(attendance).filter(v=>v==="Present").length;
  const absent  = Object.values(attendance).filter(v=>v==="Absent").length;
  const leave   = Object.values(attendance).filter(v=>v==="Leave").length;
  const pct     = total ? Math.round((present/total)*100) : 0;

  // History grouped by date
  const byDate = {};
  history.forEach(a => {
    if (!byDate[a.date]) byDate[a.date] = [];
    byDate[a.date].push(a);
  });
  const sortedDates = Object.keys(byDate).sort((a,b)=>b.localeCompare(a));

  function exportHistory() {
    exportToPDF("Attendance History",
      ["Date","Student","Status","Marked By"],
      history.map(a => {
        const s = students.find(st=>st.id===a.studentId);
        return [a.date, s?.name||a.studentId, a.status, a.markedBy];
      })
    );
  }

  return (
    <div style={{ padding:"1.5rem", display:"flex", flexDirection:"column", gap:"1.25rem" }}>
      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:10 }}>
        <div>
          <h2 style={{ fontWeight:800, fontSize:22, color:T.text }}>✅ Attendance</h2>
          <p style={{ color:T.muted, fontSize:13 }}>Mark and track daily attendance</p>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <Btn variant={viewMode==="mark"?"primary":"ghost"} onClick={()=>setViewMode("mark")}>📝 Mark</Btn>
          <Btn variant={viewMode==="history"?"primary":"ghost"} onClick={()=>setViewMode("history")}>📋 History</Btn>
        </div>
      </div>

      {/* Filters */}
      <Card style={{ padding:"1rem 1.25rem" }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr auto", gap:10, alignItems:"flex-end" }}>
          <div>
            <label style={{ fontSize:12, fontWeight:600, color:T.textSub, display:"block", marginBottom:5 }}>Batch</label>
            <select value={selectedBatch} onChange={e=>setBatch(e.target.value)}
              style={{ width:"100%", height:40, border:`1.5px solid ${T.border}`, borderRadius:9,
                padding:"0 12px", fontSize:14, color:T.text, background:"#fff", outline:"none" }}>
              <option value="">— Select batch —</option>
              {batches.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize:12, fontWeight:600, color:T.textSub, display:"block", marginBottom:5 }}>Date</label>
            <input type="date" value={date} onChange={e=>setDate(e.target.value)}
              style={{ width:"100%", height:40, border:`1.5px solid ${T.border}`, borderRadius:9,
                padding:"0 12px", fontSize:14, color:T.text, background:"#fff", outline:"none" }} />
          </div>
          {viewMode==="history" && (
            <Btn variant="ghost" onClick={exportHistory} size="sm">🖨 Export PDF</Btn>
          )}
        </div>
      </Card>

      {/* ── MARK MODE ── */}
      {viewMode==="mark" && (
        <>
          {/* Stats */}
          {selectedBatch && students.length > 0 && (
            <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:10 }}>
              {[
                { label:"Total",   value:total,   color:T.primary, bg:T.primaryLight },
                { label:"Present", value:present, color:T.green,   bg:T.greenLight   },
                { label:"Absent",  value:absent,  color:T.red,     bg:T.redLight     },
                { label:"Attendance %", value:`${pct}%`, color:pct>=75?T.green:T.red, bg:pct>=75?T.greenLight:T.redLight },
              ].map(s=>(
                <div key={s.label} style={{ background:s.bg, border:`1px solid ${s.color}22`,
                  borderRadius:12, padding:"12px 16px" }}>
                  <div style={{ fontSize:11, color:s.color, fontWeight:700,
                    textTransform:"uppercase", letterSpacing:".06em" }}>{s.label}</div>
                  <div style={{ fontSize:22, fontWeight:800, color:T.text, marginTop:4 }}>{s.value}</div>
                </div>
              ))}
            </div>
          )}

          <Card>
            {!selectedBatch ? (
              <EmptyState icon="📋" title="Select a batch" sub="Choose a batch and date to mark attendance." />
            ) : loading ? <Spinner /> : students.length===0 ? (
              <EmptyState icon="👤" title="No students in this batch" sub="Enroll students first." />
            ) : (
              <>
                {/* Bulk mark toolbar */}
                {canMark && (
                  <div style={{ padding:"1rem 1.25rem", borderBottom:`1px solid ${T.border}`,
                    display:"flex", gap:8, flexWrap:"wrap", alignItems:"center" }}>
                    <span style={{ fontSize:13, color:T.muted, fontWeight:600, marginRight:4 }}>Mark all as:</span>
                    <Btn variant="success" size="sm" onClick={()=>setAll("Present")}>✅ All Present</Btn>
                    <Btn variant="danger"  size="sm" onClick={()=>setAll("Absent")}>❌ All Absent</Btn>
                    <Btn variant="warning" size="sm" onClick={()=>setAll("Leave")}>🏖️ All Leave</Btn>
                    <Btn onClick={handleSave} disabled={saving} style={{ marginLeft:"auto" }}>
                      {saving?"Saving…":"💾 Save Attendance"}
                    </Btn>
                  </div>
                )}

                {/* Student list */}
                <div style={{ overflowX:"auto" }}>
                  <table style={{ width:"100%", borderCollapse:"collapse", fontSize:14 }}>
                    <thead>
                      <tr style={{ background:T.faint }}>
                        {["#","Student Name","Email","Status"].map(h=>(
                          <th key={h} style={{ padding:"10px 16px", textAlign:"left", fontSize:11,
                            color:T.muted, fontWeight:700, letterSpacing:".05em",
                            textTransform:"uppercase", borderBottom:`1px solid ${T.border}` }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {students.map((s,i)=>{
                        const status = attendance[s.id] || "Absent";
                        const sc = STATUS_COLORS[status];
                        return (
                          <tr key={s.id} style={{ background:i%2===0?"#fff":T.faint }}>
                            <td style={{ padding:"12px 16px", color:T.muted, fontWeight:600 }}>{i+1}</td>
                            <td style={{ padding:"12px 16px", fontWeight:600 }}>{s.name}</td>
                            <td style={{ padding:"12px 16px", color:T.muted }}>{s.email}</td>
                            <td style={{ padding:"12px 16px" }}>
                              {canMark ? (
                                <div style={{ display:"flex", gap:6 }}>
                                  {["Present","Absent","Leave"].map(st=>(
                                    <button key={st} onClick={()=>setAttendance(p=>({...p,[s.id]:st}))}
                                      style={{
                                        padding:"5px 12px", borderRadius:20, border:"none",
                                        cursor:"pointer", fontSize:12, fontWeight:700,
                                        background: attendance[s.id]===st ? STATUS_COLORS[st].bg : T.faint,
                                        color:       attendance[s.id]===st ? STATUS_COLORS[st].color : T.muted,
                                        border:      attendance[s.id]===st ? `1.5px solid ${STATUS_COLORS[st].color}44` : `1.5px solid ${T.border}`,
                                        transition:"all .15s",
                                      }}>
                                      {st==="Present"?"✅":st==="Absent"?"❌":"🏖️"} {st}
                                    </button>
                                  ))}
                                </div>
                              ) : (
                                <span style={{ background:sc.bg, color:sc.color,
                                  padding:"4px 12px", borderRadius:20, fontSize:12, fontWeight:700 }}>
                                  {status}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </Card>
        </>
      )}

      {/* ── HISTORY MODE ── */}
      {viewMode==="history" && (
        <Card>
          {!selectedBatch ? (
            <EmptyState icon="📋" title="Select a batch" sub="Choose a batch to view attendance history." />
          ) : loadingHist ? <Spinner /> : sortedDates.length===0 ? (
            <EmptyState icon="📅" title="No attendance records" sub="Start marking attendance to see history." />
          ) : (
            <div>
              {sortedDates.map(date => {
                const records = byDate[date];
                const p = records.filter(r=>r.status==="Present").length;
                const pct = Math.round((p/records.length)*100);
                return (
                  <div key={date} style={{ borderBottom:`1px solid ${T.border}` }}>
                    <div style={{ padding:"12px 1.25rem", background:T.faint,
                      display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                      <span style={{ fontWeight:700, fontSize:14 }}>{date}</span>
                      <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                        <span style={{ fontSize:12, color:T.muted }}>{records.length} students</span>
                        <span style={{
                          background:pct>=75?T.greenLight:T.redLight,
                          color:pct>=75?T.green:T.red,
                          padding:"3px 10px", borderRadius:20, fontSize:12, fontWeight:700,
                        }}>{pct}% present</span>
                      </div>
                    </div>
                    <div style={{ display:"flex", flexWrap:"wrap", gap:6, padding:"10px 1.25rem" }}>
                      {records.map(r=>{
                        const s = students.find(st=>st.id===r.studentId);
                        const sc = STATUS_COLORS[r.status] || STATUS_COLORS.Absent;
                        return (
                          <span key={r.id} style={{ background:sc.bg, color:sc.color,
                            padding:"4px 10px", borderRadius:20, fontSize:12, fontWeight:600 }}>
                            {r.status==="Present"?"✅":r.status==="Absent"?"❌":"🏖️"} {s?.name||"Unknown"}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}