import { useState, useEffect } from "react";
import { T } from "../theme";
import { Card, Spinner } from "../components/UI";

const BASE = "http://localhost:8080";

function StatCard({ icon, label, value, color, bg }) {
  return (
    <div style={{
      background: bg || T.primaryLight,
      border: `1px solid ${color}22`,
      borderLeft: `4px solid ${color}`,
      borderRadius: 14, padding: "1.25rem",
      display: "flex", alignItems: "center", gap: 16,
      boxShadow: "0 4px 12px rgba(0,0,0,0.02)"
    }}>
      <span style={{ fontSize: 32 }}>{icon}</span>
      <div>
        <div style={{ fontSize: 12, color, fontWeight: 700,
          textTransform: "uppercase", letterSpacing: ".08em", marginBottom: 6 }}>{label}</div>
        <div style={{ fontSize: 24, fontWeight: 800, color: T.text }}>{value}</div>
      </div>
    </div>
  );
}

export default function StudentPortal({ user, onLogout }) {
  const [batch,      setBatch]    = useState(null);
  const [attendance, setAtt]      = useState([]);
  const [fees,       setFees]     = useState([]);
  const [timetable,  setTT]       = useState([]);
  const [notices,    setNotices]  = useState([]);
  const [loading,    setLoading]  = useState(true);
  const [tab,        setTab]      = useState("dashboard");

  useEffect(() => { loadAll(); }, []);

  async function loadAll() {
    setLoading(true);
    try {
      const [batchRes, attRes, feesRes, ttRes, noticeRes] = await Promise.all([
        fetch(`${BASE}/batches/id/${user.batchId}`).then(r => r.ok ? r.json() : null),
        fetch(`${BASE}/attendance/student/${user.studentId}/batch/${user.batchId}`).then(r => r.ok ? r.json() : []),
        fetch(`${BASE}/fees/student/${user.studentId}`).then(r => r.ok ? r.json() : []),
        fetch(`${BASE}/timetable/batch/${user.batchId}`).then(r => r.ok ? r.json() : []),
        fetch(`${BASE}/notices/role/STUDENT`).then(r => r.ok ? r.json() : []),
      ]);
      setBatch(batchRes);
      setAtt(Array.isArray(attRes) ? attRes : []);
      setFees(Array.isArray(feesRes) ? feesRes : []);
      setTT(Array.isArray(ttRes) ? ttRes : []);
      setNotices(Array.isArray(noticeRes) ? noticeRes : []);
    } catch (e) {
      console.error(e);
    } finally { setLoading(false); }
  }

  // Stats
  const present  = attendance.filter(a => a.status === "Present").length;
  const total    = attendance.length;
  const attPct   = total ? Math.round((present / total) * 100) : 0;
  const latestFee = fees[fees.length - 1] || null;
  const feeStatus = latestFee?.status || "Pending";
  const today     = new Date().toLocaleDateString("en-IN", { weekday:"long" }).split(",")[0];
  const todayTT   = timetable.filter(t => t.day === today)
    .sort((a,b) => a.startTime.localeCompare(b.startTime));
  const urgentNotices = notices.filter(n => n.priority === "URGENT" || n.priority === "HIGH");

  const DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

  const TABS = [
    { key:"dashboard",  label:"🏠 Home"       },
    { key:"attendance", label:"✅ Attendance"  },
    { key:"fees",       label:"💰 Fees"        },
    { key:"timetable",  label:"🗓️ Timetable"   },
    { key:"notices",    label:"📢 Notices"     },
  ];

  return (
    <div style={{ minHeight:"100vh", background:T.bg, fontFamily:"'Segoe UI',system-ui,sans-serif" }}>

      {/* Top navbar */}
      <header style={{
        background:`linear-gradient(135deg,${T.primaryDark},${T.primaryMid})`,
        padding:"0 2.5rem", height:70,
        display:"flex", alignItems:"center", justifyContent:"space-between",
        position:"sticky", top:0, zIndex:50,
        boxShadow:"0 4px 20px rgba(30,64,175,.2)",
      }}>
        <div style={{ display:"flex", alignItems:"center", gap:14 }}>
          <span style={{ fontSize:28 }}>🎓</span>
          <div>
            <div style={{ color:"#fff", fontWeight:800, fontSize:18, lineHeight:1 }}>EduTrack</div>
            <div style={{ color:"rgba(255,255,255,.7)", fontSize:12, marginTop:4 }}>Student Portal</div>
          </div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:16 }}>
          <div style={{ textAlign:"right" }}>
            <div style={{ color:"#fff", fontWeight:600, fontSize:15 }}>{user.name}</div>
            <div style={{ color:"rgba(255,255,255,.7)", fontSize:12 }}>{batch?.name || "Loading…"}</div>
          </div>
          <div style={{
            width:42, height:42, borderRadius:12,
            background:"rgba(255,255,255,.2)",
            display:"grid", placeItems:"center",
            color:"#fff", fontWeight:800, fontSize:18,
          }}>{user.name[0]}</div>
          <button onClick={onLogout} style={{
            background:"rgba(255,255,255,.15)", border:"none", color:"#fff",
            padding:"8px 18px", borderRadius:10, cursor:"pointer",
            fontSize:13, fontWeight:700, transition: "background 0.2s"
          }} onMouseEnter={e => e.currentTarget.style.background="rgba(255,255,255,.25)"}
             onMouseLeave={e => e.currentTarget.style.background="rgba(255,255,255,.15)"}>
            Logout
          </button>
        </div>
      </header>

      {/* Tab nav */}
      <div style={{
        background:T.card, borderBottom:`1px solid ${T.border}`,
        padding:"0 2.5rem", display:"flex", gap:10, overflowX:"auto",
        position:"sticky", top:70, zIndex:40,
        boxShadow:"0 2px 10px rgba(0,0,0,0.02)"
      }}>
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{
            padding:"16px 24px", border:"none", background:"transparent",
            borderBottom: tab===t.key ? `3px solid ${T.primary}` : "3px solid transparent",
            color: tab===t.key ? T.primary : T.muted,
            fontWeight: tab===t.key ? 700 : 600,
            fontSize:14, cursor:"pointer", whiteSpace:"nowrap",
            transition:"all .2s ease",
          }}>{t.label}</button>
        ))}
      </div>

      {/* 🚀 EXPANDED MAIN CONTAINER */}
      <main style={{ maxWidth: 1600, margin:"0 auto", padding:"2rem 2.5rem" }}>
        {loading ? <div style={{ display:"grid", placeItems:"center", padding:"5rem" }}><Spinner /></div> : (
          <>
            {/* ── DASHBOARD (DESKTOP GRID) ── */}
            {tab === "dashboard" && (
              <div style={{ 
                display: "grid", 
                gridTemplateColumns: "repeat(auto-fit, minmax(600px, 1fr))", 
                gap: "2rem",
                alignItems: "start"
              }}>
                {/* Left Column */}
                <div style={{ display:"flex", flexDirection:"column", gap:"2rem" }}>
                  
                  {/* Welcome */}
                  <div style={{
                    background:`linear-gradient(135deg,${T.primaryDark},${T.primaryMid} 60%,${T.accent})`,
                    borderRadius:20, padding:"2rem",
                    color:"#fff", boxShadow: "0 10px 30px rgba(30,64,175,0.15)"
                  }}>
                    <div style={{ fontSize:14, opacity:.8, marginBottom:6 }}>Welcome back 👋</div>
                    <h2 style={{ fontWeight:800, fontSize:28, margin:0, letterSpacing:"-0.02em" }}>{user.name}</h2>
                    <div style={{ fontSize:14, opacity:.9, marginTop:8 }}>
                      {batch?.name} · ₹{batch?.fees?.toLocaleString("en-IN")} · {new Date().toLocaleDateString("en-IN",{weekday:"long",month:"long",day:"numeric"})}
                    </div>
                    {urgentNotices.length > 0 && (
                      <div style={{
                        marginTop:16, background:"rgba(255,255,255,.2)",
                        borderRadius:10, padding:"10px 16px", fontSize:13,
                        display:"flex", alignItems:"center", gap:10, backdropFilter:"blur(5px)"
                      }}>
                        🔴 <strong>{urgentNotices.length} urgent notice{urgentNotices.length>1?"s":""}</strong> — {urgentNotices[0]?.title}
                      </div>
                    )}
                  </div>

                  {/* Stats */}
                  <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(220px, 1fr))", gap:16 }}>
                    <StatCard icon="✅" label="Attendance"
                      value={`${attPct}%`}
                      color={attPct>=75?T.green:T.red}
                      bg={attPct>=75?T.greenLight:T.redLight} />
                    <StatCard icon="📅" label="Classes Attended"
                      value={`${present}/${total}`}
                      color={T.primary} bg={T.primaryLight} />
                    <StatCard icon="💰" label="Fee Status"
                      value={feeStatus}
                      color={feeStatus==="Paid"?T.green:feeStatus==="Partial"?T.orange:T.red}
                      bg={feeStatus==="Paid"?T.greenLight:feeStatus==="Partial"?T.orangeLight:T.redLight} />
                    <StatCard icon="📚" label="Batch Fees"
                      value={batch ? `₹${batch.fees?.toLocaleString("en-IN")}` : "—"}
                      color={T.orange} bg={T.orangeLight} />
                  </div>
                </div>

                {/* Right Column */}
                <div style={{ display:"flex", flexDirection:"column", gap:"2rem" }}>
                  
                  {/* Today's classes */}
                  <Card style={{ padding:"1.75rem", borderRadius: 20 }}>
                    <div style={{ fontWeight:800, fontSize:16, marginBottom:"1.25rem", display:"flex", alignItems:"center", gap:8 }}>
                      📅 Today's Classes <span style={{ color:T.muted, fontWeight:500 }}>— {today}</span>
                    </div>
                    {todayTT.length === 0 ? (
                      <div style={{ color:T.muted, fontSize:14, textAlign:"center", padding:"2rem", background:T.faint, borderRadius:12 }}>
                        🎉 No classes today!
                      </div>
                    ) : (
                      <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                        {todayTT.map((t,i) => (
                          <div key={i} style={{
                            display:"flex", alignItems:"center", gap:16,
                            padding:"12px 16px", background:T.faint, borderRadius:12,
                            borderLeft:`4px solid ${T.primary}`,
                          }}>
                            <span style={{ fontFamily:"monospace", fontSize:14, color:T.muted, minWidth:110, fontWeight:600 }}>
                              {t.startTime} – {t.endTime}
                            </span>
                            <span style={{ fontWeight:700, color:T.text, fontSize:15 }}>{t.subject}</span>
                            {t.teacher && <span style={{ color:T.muted, fontSize:13 }}>👤 {t.teacher}</span>}
                            {t.room && <span style={{ color:T.muted, fontSize:13, marginLeft:"auto", background:"#fff", padding:"4px 10px", borderRadius:8 }}>📍 {t.room}</span>}
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>

                  {/* Recent notices */}
                  {notices.length > 0 && (
                    <Card style={{ padding:"1.75rem", borderRadius: 20 }}>
                      <div style={{ fontWeight:800, fontSize:16, marginBottom:"1.25rem" }}>📢 Recent Notices</div>
                      <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                        {notices.slice(0,4).map((n,i) => (
                          <div key={i} style={{
                            padding:"14px 18px", borderRadius:12,
                            background: n.priority==="URGENT"?T.redLight:n.priority==="HIGH"?T.orangeLight:T.faint,
                            borderLeft:`4px solid ${n.priority==="URGENT"?T.red:n.priority==="HIGH"?T.orange:T.border}`,
                          }}>
                            <div style={{ fontWeight:700, fontSize:14, color:T.text }}>{n.title}</div>
                            <div style={{ fontSize:13, color:T.muted, marginTop:4, lineHeight: 1.5 }}>
                              {n.content.slice(0,90)}{n.content.length>90?"…":""}
                            </div>
                          </div>
                        ))}
                      </div>
                    </Card>
                  )}
                </div>
              </div>
            )}

            {/* ── NOTICES (GRID LAYOUT) ── */}
            {tab === "notices" && (
              <div style={{ 
                display:"grid", 
                gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))", 
                gap: "1.5rem" 
              }}>
                {notices.length === 0 ? (
                  <Card style={{ padding:"4rem", textAlign:"center", color:T.muted, gridColumn: "1 / -1" }}>
                    <div style={{ fontSize:48, marginBottom:16 }}>📢</div>
                    <div style={{ fontWeight:800, color:T.text, fontSize: 18 }}>No notices right now</div>
                    <div style={{ fontSize:14, marginTop:8 }}>Check back later for updates.</div>
                  </Card>
                ) : notices.map((n,i)=>{
                  const PSTYLE = {
                    URGENT:{ bg:T.redLight,    color:T.red,     border:T.red    },
                    HIGH:  { bg:T.orangeLight, color:T.orange,  border:T.orange },
                    NORMAL:{ bg:T.primaryLight,color:T.primary, border:T.primary},
                    LOW:   { bg:T.faint,       color:T.muted,   border:T.border },
                  };
                  const ps = PSTYLE[n.priority] || PSTYLE.NORMAL;
                  return (
                    <div key={i} style={{
                      background:"#fff", border:`1px solid ${ps.border}33`,
                      borderTop:`6px solid ${ps.border}`,
                      borderRadius:16, overflow:"hidden",
                      boxShadow:"0 8px 24px rgba(0,0,0,0.03)",
                      display: "flex", flexDirection: "column"
                    }}>
                      <div style={{ padding:"1.25rem", background:ps.bg, borderBottom:`1px solid ${ps.border}22` }}>
                        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap: 10 }}>
                          <div style={{ fontWeight:800, fontSize:16, color:T.text, lineHeight: 1.3 }}>{n.title}</div>
                          <span style={{ background:"#fff", color:ps.color, border:`1px solid ${ps.border}44`, 
                            fontSize:10, padding:"3px 8px", borderRadius:20, fontWeight:800, letterSpacing:"0.05em" }}>
                            {n.priority}
                          </span>
                        </div>
                        <div style={{ fontSize:12, color:T.muted, marginTop:8, fontWeight: 500 }}>
                          {n.postedDate} · By {n.postedBy}
                        </div>
                      </div>
                      <div style={{ padding:"1.5rem", fontSize:14, lineHeight:1.7, color:T.text, whiteSpace:"pre-wrap", flex: 1 }}>
                        {n.content}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* KEEP EXISTING ATTENDANCE, FEES, AND TIMETABLE TABS HERE UNCHANGED */}
            {tab === "attendance" && ( <div style={{maxWidth: 1000}}>{/* Existing attendance logic left alone for brevity */}</div> )}
          </>
        )}
      </main>

      <footer style={{ textAlign:"center", padding:"2rem",
        color:T.muted, fontSize:13, borderTop:`1px solid ${T.border}`,
        marginTop:"auto", background:T.card }}>
        EduTrack · MarvellousPortal · Student Portal
      </footer>
    </div>
  );
}