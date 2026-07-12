import { useState, useEffect } from "react";
import { T } from "../theme";
import { Card, Spinner } from "../components/UI";
import { useTranslation } from "react-i18next"; // <-- ADDED

const BASE = "http://localhost:8080";

function StatCard({ icon, label, value, color, bg }) {
  return (
    <div style={{
      background: bg || T.primaryLight,
      border: `1px solid ${color}22`,
      borderLeft: `4px solid ${color}`,
      borderRadius: 14, padding: "1.1rem 1.25rem",
      display: "flex", alignItems: "center", gap: 14,
    }}>
      <span style={{ fontSize: 28 }}>{icon}</span>
      <div>
        <div style={{ fontSize: 11, color, fontWeight: 700,
          textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 4 }}>{label}</div>
        <div style={{ fontSize: 22, fontWeight: 800, color: T.text }}>{value}</div>
      </div>
    </div>
  );
}

export default function ParentPortal({ user, onLogout }) {
  const { t } = useTranslation(); // <-- Initialize translation hook

  const [batch,      setBatch]   = useState(null);
  const [student,    setStudent] = useState(null);
  const [attendance, setAtt]     = useState([]);
  const [fees,       setFees]    = useState([]);
  const [timetable,  setTT]      = useState([]);
  const [notices,    setNotices] = useState([]);
  const [loading,    setLoading] = useState(true);
  const [tab,        setTab]     = useState("overview");

  useEffect(() => { loadAll(); }, []);

  async function loadAll() {
    setLoading(true);
    try {
      // First get all batches to find the student
      const batchesRes = await fetch(`${BASE}/batches`).then(r => r.json());
      const allStudentsArr = await Promise.all(
        batchesRes.map(b => fetch(`${BASE}/students/batch/${b.id}`).then(r => r.json()))
      );
      const allStudents = allStudentsArr.flat();
      const found = allStudents.find(s => s.id === user.studentId);
      setStudent(found || null);

      if (found) {
        const batchData = batchesRes.find(b => b.id === found.batchId);
        setBatch(batchData || null);

        const [attRes, feesRes, ttRes, noticeRes] = await Promise.all([
          fetch(`${BASE}/attendance/student/${found.id}/batch/${found.batchId}`).then(r => r.ok ? r.json() : []),
          fetch(`${BASE}/fees/student/${found.id}`).then(r => r.ok ? r.json() : []),
          fetch(`${BASE}/timetable/batch/${found.batchId}`).then(r => r.ok ? r.json() : []),
          fetch(`${BASE}/notices/role/PARENT`).then(r => r.ok ? r.json() : []),
        ]);
        setAtt(Array.isArray(attRes) ? attRes : []);
        setFees(Array.isArray(feesRes) ? feesRes : []);
        setTT(Array.isArray(ttRes) ? ttRes : []);
        setNotices(Array.isArray(noticeRes) ? noticeRes : []);
      }
    } catch (e) {
      console.error(e);
    } finally { setLoading(false); }
  }

  const present  = attendance.filter(a => a.status === "Present").length;
  const total    = attendance.length;
  const attPct   = total ? Math.round((present / total) * 100) : 0;
  const latestFee = fees[fees.length - 1] || null;
  const feeStatus = latestFee?.status || "No record";
  const today = new Date().toLocaleDateString("en-IN", { weekday: "long" }).split(",")[0];
  const todayTT = timetable
    .filter(t => t.day === today)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const TABS = [
    { key:"overview",   label:`🏠 ${t("overview", "Overview")}`    },
    { key:"attendance", label:`✅ ${t("attendance", "Attendance")}`},
    { key:"fees",       label:`💰 ${t("fees", "Fees")}`            },
    { key:"timetable",  label:`🗓️ ${t("timetable", "Timetable")}`  },
    { key:"notices",    label:`📢 ${t("notices", "Notices")}`      },
  ];

  const DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

  return (
    <div style={{ minHeight:"100vh", background:T.bg, fontFamily:"'Segoe UI',system-ui,sans-serif" }}>

      {/* Header */}
      <header style={{
        background:`linear-gradient(135deg,#0F172A,#1E3A8A)`,
        padding:"0 1.5rem", height:60,
        display:"flex", alignItems:"center", justifyContent:"space-between",
        position:"sticky", top:0, zIndex:50,
        boxShadow:"0 4px 16px rgba(0,0,0,.3)",
      }}>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <span style={{ fontSize:24 }}>👨‍👩‍👦</span>
          <div>
            <div style={{ color:"#fff", fontWeight:800, fontSize:16, lineHeight:1 }}>EduTrack</div>
            <div style={{ color:"rgba(255,255,255,.5)", fontSize:10 }}>{t("parentPortal", "Parent Portal")}</div>
          </div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:12 }}>
          <div style={{ textAlign:"right" }}>
            <div style={{ color:"#fff", fontWeight:600, fontSize:13 }}>{user.name}</div>
            <div style={{ color:"rgba(255,255,255,.5)", fontSize:11 }}>
              {t("child", "Child:")} {student?.name || user.childName || "Loading…"}
            </div>
          </div>
          <button onClick={onLogout} style={{
            background:"rgba(255,255,255,.12)", border:"none", color:"#fff",
            padding:"6px 14px", borderRadius:8, cursor:"pointer",
            fontSize:12, fontWeight:600,
          }}>{t("logout", "Logout")}</button>
        </div>
      </header>

      {/* Tab nav */}
      <div style={{
        background:T.card, borderBottom:`1px solid ${T.border}`,
        padding:"0 1.5rem", display:"flex", gap:0, overflowX:"auto",
        position:"sticky", top:60, zIndex:40,
      }}>
        {TABS.map(tData => (
          <button key={tData.key} onClick={() => setTab(tData.key)} style={{
            padding:"14px 18px", border:"none", background:"transparent",
            borderBottom: tab===tData.key ? `2.5px solid ${T.primary}` : "2.5px solid transparent",
            color: tab===tData.key ? T.primary : T.muted,
            fontWeight: tab===tData.key ? 700 : 500,
            fontSize:13, cursor:"pointer", whiteSpace:"nowrap",
            transition:"all .15s",
          }}>{tData.label}</button>
        ))}
      </div>

      <main style={{ maxWidth:900, margin:"0 auto", padding:"1.5rem 1rem" }}>
        {loading ? (
          <div style={{ display:"grid", placeItems:"center", padding:"4rem" }}><Spinner /></div>
        ) : (
          <>
            {/* ── OVERVIEW ── */}
            {tab === "overview" && (
              <div style={{ display:"flex", flexDirection:"column", gap:"1.25rem" }}>

                {/* Child card */}
                <div style={{
                  background:`linear-gradient(135deg,#0F172A,#1E3A8A 60%,${T.accent})`,
                  borderRadius:16, padding:"1.5rem", color:"#fff",
                }}>
                  <div style={{ fontSize:12, opacity:.6, marginBottom:4 }}>{t("trackingProgress", "Tracking progress of")}</div>
                  <h2 style={{ fontWeight:800, fontSize:22, margin:0 }}>
                    {student?.name || user.childName}
                  </h2>
                  <div style={{ fontSize:13, opacity:.75, marginTop:4 }}>
                    {batch?.name} · {t("enrolled", "Enrolled:")} {student?.enrollmentDate} · {t("status", "Status:")} {t((student?.status || "").toLowerCase(), student?.status)}
                  </div>
                </div>

                {/* Stats */}
                <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:12 }}>
                  <StatCard icon="✅" label={t("attendance", "Attendance")}
                    value={`${attPct}%`}
                    color={attPct>=75?T.green:T.red}
                    bg={attPct>=75?T.greenLight:T.redLight} />
                  <StatCard icon="📅" label={t("daysPresent", "Days Present")}
                    value={`${present} / ${total}`}
                    color={T.primary} bg={T.primaryLight} />
                  <StatCard icon="💰" label={t("feeStatus", "Fee Status")}
                    value={t(feeStatus.toLowerCase(), feeStatus)}
                    color={feeStatus==="Paid"?T.green:feeStatus==="Partial"?T.orange:T.red}
                    bg={feeStatus==="Paid"?T.greenLight:feeStatus==="Partial"?T.orangeLight:T.redLight} />
                  <StatCard icon="📚" label={t("batch", "Batch")}
                    value={batch?.name || "—"}
                    color={T.purple} bg={T.purpleLight} />
                </div>

                {/* Alerts */}
                <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                  {attPct < 75 && total > 0 && (
                    <div style={{ background:T.redLight, border:`1px solid ${T.red}33`,
                      borderRadius:12, padding:"14px 16px", display:"flex", gap:12, alignItems:"center" }}>
                      <span style={{ fontSize:24 }}>⚠️</span>
                      <div>
                        <div style={{ fontWeight:700, color:T.red, fontSize:14 }}>
                          {t("lowAttAlert", "Low Attendance Alert")}
                        </div>
                        <div style={{ fontSize:13, color:T.red, opacity:.8, marginTop:2 }}>
                          {student?.name} {t("attBelow", "'s attendance is")} {attPct}% — {t("attEncourage", "below the required 75%. Please encourage regular attendance.")}
                        </div>
                      </div>
                    </div>
                  )}
                  {feeStatus === "Pending" && (
                    <div style={{ background:T.orangeLight, border:`1px solid ${T.orange}33`,
                      borderRadius:12, padding:"14px 16px", display:"flex", gap:12, alignItems:"center" }}>
                      <span style={{ fontSize:24 }}>💳</span>
                      <div>
                        <div style={{ fontWeight:700, color:T.orange, fontSize:14 }}>
                          {t("feePending", "Fee Payment Pending")}
                        </div>
                        <div style={{ fontSize:13, color:T.orange, opacity:.8, marginTop:2 }}>
                          {t("feePendingMsg", "Fee payment is pending for")} {student?.name}. {t("contactInst", "Please contact the institute.")}
                        </div>
                      </div>
                    </div>
                  )}
                  {attPct >= 75 && feeStatus === "Paid" && (
                    <div style={{ background:T.greenLight, border:`1px solid ${T.green}33`,
                      borderRadius:12, padding:"14px 16px", display:"flex", gap:12, alignItems:"center" }}>
                      <span style={{ fontSize:24 }}>🌟</span>
                      <div>
                        <div style={{ fontWeight:700, color:T.green, fontSize:14 }}>{t("allGood", "All Good!")}</div>
                        <div style={{ fontSize:13, color:T.green, opacity:.8, marginTop:2 }}>
                          {student?.name} {t("goodStandingMsg", "has good attendance and fees are paid. Keep it up!")}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Today's schedule */}
                <Card style={{ padding:"1.25rem" }}>
                  <div style={{ fontWeight:700, fontSize:15, marginBottom:"1rem" }}>
                    📅 {t("todaySchedule", "Today's Schedule")} — {t(today.toLowerCase(), today)}
                  </div>
                  {todayTT.length === 0 ? (
                    <div style={{ color:T.muted, fontSize:13, textAlign:"center", padding:"1rem" }}>
                      {t("noClasses", "No classes today.")}
                    </div>
                  ) : (
                    <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                      {todayTT.map((tData,i) => (
                        <div key={i} style={{
                          display:"flex", alignItems:"center", gap:14, flexWrap:"wrap",
                          padding:"10px 14px", background:T.faint, borderRadius:10,
                          borderLeft:`3px solid ${T.primary}`,
                        }}>
                          <span style={{ fontFamily:"monospace", fontSize:13, color:T.muted, minWidth:110 }}>
                            {tData.startTime} – {tData.endTime}
                          </span>
                          <span style={{ fontWeight:600, color:T.text, flex:1 }}>{tData.subject}</span>
                          {tData.teacher && <span style={{ color:T.muted, fontSize:12 }}>👤 {tData.teacher}</span>}
                        </div>
                      ))}
                    </div>
                  )}
                </Card>

                {/* Recent notices */}
                {notices.length > 0 && (
                  <Card style={{ padding:"1.25rem" }}>
                    <div style={{ fontWeight:700, fontSize:15, marginBottom:"1rem" }}>📢 {t("parentNotices", "Notices for Parents")}</div>
                    {notices.slice(0,3).map((n,i) => (
                      <div key={i} style={{
                        padding:"10px 14px", borderRadius:10, marginBottom:8,
                        background:n.priority==="URGENT"?T.redLight:n.priority==="HIGH"?T.orangeLight:T.faint,
                        borderLeft:`3px solid ${n.priority==="URGENT"?T.red:n.priority==="HIGH"?T.orange:T.border}`,
                      }}>
                        <div style={{ fontWeight:600, fontSize:13, color:T.text }}>{n.title}</div>
                        <div style={{ fontSize:12, color:T.muted, marginTop:2 }}>
                          {n.content.slice(0,100)}{n.content.length>100?"…":""}
                        </div>
                      </div>
                    ))}
                  </Card>
                )}
              </div>
            )}

            {/* ── ATTENDANCE ── */}
            {tab === "attendance" && (
              <div style={{ display:"flex", flexDirection:"column", gap:"1.25rem" }}>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12 }}>
                  {[
                    { label:t("present", "Present"), value:present, color:T.green, bg:T.greenLight },
                    { label:t("absent", "Absent"), value:attendance.filter(a=>a.status==="Absent").length, color:T.red, bg:T.redLight },
                    { label:t("leave", "Leave"), value:attendance.filter(a=>a.status==="Leave").length, color:T.orange, bg:T.orangeLight },
                  ].map(s=>(
                    <div key={s.label} style={{ background:s.bg, border:`1px solid ${s.color}22`,
                      borderRadius:12, padding:"14px 16px" }}>
                      <div style={{ fontSize:11, color:s.color, fontWeight:700,
                        textTransform:"uppercase", letterSpacing:".06em" }}>{s.label}</div>
                      <div style={{ fontSize:24, fontWeight:800, color:T.text, marginTop:4 }}>{s.value}</div>
                    </div>
                  ))}
                </div>

                <Card style={{ padding:"1.25rem" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                    <span style={{ fontWeight:700 }}>{t("overallAtt", "Overall Attendance of")} {student?.name}</span>
                    <span style={{ fontWeight:800, color:attPct>=75?T.green:T.red, fontSize:18 }}>{attPct}%</span>
                  </div>
                  <div style={{ height:12, background:T.faint, borderRadius:99, overflow:"hidden", marginBottom:6 }}>
                    <div style={{ height:"100%", width:`${attPct}%`,
                      background:attPct>=75?T.green:T.red, borderRadius:99, transition:"width .6s" }} />
                  </div>
                  <div style={{ fontSize:12, color:T.muted }}>
                    {attPct>=75 ? t("goodAtt", "✅ Good attendance! Your child is regular.") : t("badAtt", "⚠️ Below 75%. Please ensure regular attendance.")}
                  </div>
                </Card>

                <Card>
                  <div style={{ padding:"1rem 1.25rem", borderBottom:`1px solid ${T.border}`,
                    fontWeight:700, fontSize:15 }}>{t("attHistory", "Attendance History")}</div>
                  {attendance.length === 0 ? (
                    <div style={{ padding:"2rem", textAlign:"center", color:T.muted, fontSize:13 }}>
                      {t("noAttRecords", "No attendance records yet.")}
                    </div>
                  ) : (
                    <div style={{ overflowX:"auto" }}>
                      <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
                        <thead>
                          <tr style={{ background:T.faint }}>
                            {["#", t("date", "Date"), t("status", "Status")].map(h=>(
                              <th key={h} style={{ padding:"10px 14px", textAlign:"left", fontSize:11,
                                color:T.muted, fontWeight:700, letterSpacing:".05em",
                                textTransform:"uppercase", borderBottom:`1px solid ${T.border}` }}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {[...attendance].sort((a,b)=>b.date.localeCompare(a.date)).map((a,i)=>(
                            <tr key={i} style={{ background:i%2===0?"#fff":T.faint }}>
                              <td style={{ padding:"10px 14px", color:T.muted }}>{i+1}</td>
                              <td style={{ padding:"10px 14px", fontWeight:500 }}>{a.date}</td>
                              <td style={{ padding:"10px 14px" }}>
                                <span style={{
                                  background:a.status==="Present"?T.greenLight:a.status==="Leave"?T.orangeLight:T.redLight,
                                  color:a.status==="Present"?T.green:a.status==="Leave"?T.orange:T.red,
                                  padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:700,
                                }}>{a.status==="Present"?"✅":a.status==="Leave"?"🏖️":"❌"} {t(a.status.toLowerCase(), a.status)}</span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </Card>
              </div>
            )}

            {/* ── FEES ── */}
            {tab === "fees" && (
              <div style={{ display:"flex", flexDirection:"column", gap:"1.25rem" }}>
                <Card style={{ padding:"1.5rem" }}>
                  <div style={{ fontWeight:700, fontSize:15, marginBottom:"1.25rem" }}>
                    💰 {t("feeDetails", "Fee Details for")} {student?.name}
                  </div>
                  {fees.length === 0 ? (
                    <div style={{ textAlign:"center", color:T.muted, padding:"2rem", fontSize:13 }}>
                      {t("noFeeRecords", "No fee records found. Contact admin.")}
                    </div>
                  ) : fees.map((f,i)=>{
                    const pct = f.totalFees ? Math.min(100,Math.round((f.amountPaid/f.totalFees)*100)) : 0;
                    return (
                      <div key={i} style={{ marginBottom:"1.5rem" }}>
                        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6, flexWrap:"wrap", gap:8 }}>
                          <div>
                            <span style={{ fontWeight:700, fontSize:16 }}>₹{f.amountPaid?.toLocaleString("en-IN")}</span>
                            <span style={{ color:T.muted, fontSize:13 }}> {t("paidOf", "paid of")} ₹{f.totalFees?.toLocaleString("en-IN")}</span>
                          </div>
                          <span style={{
                            background:f.status==="Paid"?T.greenLight:f.status==="Partial"?T.orangeLight:T.redLight,
                            color:f.status==="Paid"?T.green:f.status==="Partial"?T.orange:T.red,
                            padding:"4px 14px", borderRadius:20, fontSize:13, fontWeight:700,
                          }}>{t(f.status.toLowerCase(), f.status)}</span>
                        </div>
                        <div style={{ height:14, background:T.faint, borderRadius:99, overflow:"hidden", marginBottom:8 }}>
                          <div style={{ height:"100%", width:`${pct}%`,
                            background:pct>=100?T.green:pct>0?T.orange:T.red,
                            borderRadius:99, transition:"width .6s" }} />
                        </div>
                        <div style={{ display:"flex", gap:16, fontSize:12, color:T.muted, flexWrap:"wrap" }}>
                          <span>📅 {t("dateField", "Date:")} <strong>{f.paymentDate}</strong></span>
                          <span>💳 {t("modeField", "Mode:")} <strong>{t(f.mode?.toLowerCase() || "cash", f.mode)}</strong></span>
                          {f.remarks && <span>📝 {f.remarks}</span>}
                        </div>
                        {f.status !== "Paid" && (
                          <div style={{ marginTop:10, background:T.redLight, color:T.red,
                            padding:"8px 12px", borderRadius:8, fontSize:12, fontWeight:500 }}>
                            ⚠️ {t("balanceDue", "Balance due:")} ₹{(f.totalFees-f.amountPaid).toLocaleString("en-IN")} — {t("contactInst", "Please contact the institute.")}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </Card>
              </div>
            )}

            {/* ── TIMETABLE ── */}
            {tab === "timetable" && (
              <div style={{ display:"flex", flexDirection:"column", gap:"1.25rem" }}>
                {DAYS.map(day => {
                  const classes = timetable.filter(tData=>tData.day===day)
                    .sort((a,b)=>a.startTime.localeCompare(b.startTime));
                  if (classes.length === 0) return null;
                  return (
                    <Card key={day} style={{ padding:"1.25rem" }}>
                      <div style={{ fontWeight:700, fontSize:14, marginBottom:10,
                        display:"flex", alignItems:"center", gap:8 }}>
                        <span style={{
                          background:day===today?T.primary:T.faint,
                          color:day===today?"#fff":T.textSub,
                          padding:"3px 12px", borderRadius:20, fontSize:12, fontWeight:700,
                        }}>{t(day.toLowerCase(), day)}</span>
                        {day===today && <span style={{ fontSize:11, color:T.primary, fontWeight:600 }}>← {t("today", "Today")}</span>}
                      </div>
                      <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                        {classes.map((c,i)=>(
                          <div key={i} style={{
                            display:"flex", alignItems:"center", gap:12, flexWrap:"wrap",
                            padding:"10px 14px", background:T.faint, borderRadius:10,
                            borderLeft:`3px solid ${T.primary}`,
                          }}>
                            <span style={{ fontFamily:"monospace", fontSize:12, color:T.muted, minWidth:110 }}>
                              {c.startTime} – {c.endTime}
                            </span>
                            <span style={{ fontWeight:600, color:T.text, flex:1 }}>{c.subject}</span>
                            {c.teacher && <span style={{ fontSize:12, color:T.muted }}>👤 {c.teacher}</span>}
                          </div>
                        ))}
                      </div>
                    </Card>
                  );
                })}
                {timetable.length === 0 && (
                  <Card style={{ padding:"3rem", textAlign:"center", color:T.muted }}>
                    <div style={{ fontSize:36, marginBottom:10 }}>🗓️</div>
                    <div style={{ fontWeight:700, color:T.text }}>{t("noTimetable", "No timetable yet")}</div>
                  </Card>
                )}
              </div>
            )}

            {/* ── NOTICES ── */}
            {tab === "notices" && (
              <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                {notices.length === 0 ? (
                  <Card style={{ padding:"3rem", textAlign:"center", color:T.muted }}>
                    <div style={{ fontSize:36, marginBottom:10 }}>📢</div>
                    <div style={{ fontWeight:700, color:T.text }}>{t("noNoticesRightNow", "No notices right now")}</div>
                  </Card>
                ) : notices.map((n,i)=>{
                  const PSTYLE = {
                    URGENT:{ bg:T.redLight, color:T.red, border:T.red },
                    HIGH:  { bg:T.orangeLight, color:T.orange, border:T.orange },
                    NORMAL:{ bg:T.primaryLight, color:T.primary, border:T.primary },
                    LOW:   { bg:T.faint, color:T.muted, border:T.border },
                  };
                  const ps = PSTYLE[n.priority]||PSTYLE.NORMAL;
                  return (
                    <div key={i} style={{
                      background:"#fff", border:`1.5px solid ${ps.border}22`,
                      borderLeft:`4px solid ${ps.border}`,
                      borderRadius:14, overflow:"hidden", boxShadow:T.shadow,
                    }}>
                      <div style={{ padding:"14px 16px", background:ps.bg }}>
                        <div style={{ fontWeight:700, fontSize:15, color:T.text, marginBottom:4 }}>{n.title}</div>
                        <div style={{ fontSize:11, color:T.muted }}>
                          {n.postedDate} · {t("by", "By")} {n.postedBy}
                        </div>
                      </div>
                      <div style={{ padding:"14px 16px", fontSize:13, lineHeight:1.7,
                        color:T.text, whiteSpace:"pre-wrap" }}>{n.content}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>

      <footer style={{ textAlign:"center", padding:"1.5rem", color:T.muted,
        fontSize:12, borderTop:`1px solid ${T.border}`,
        marginTop:"2rem", background:T.card }}>
        EduTrack · MarvellousPortal · {t("parentPortal", "Parent Portal")} · Powered by Claude AI 🤖
      </footer>
    </div>
  );
}