import { T } from "../theme";
import { StatCard, Card, Spinner } from "../components/UI";

export default function Dashboard({ batches, allStudents, loading, setPage, setBatchFilter }) {

  const totalStudents  = allStudents.length;
  const activeStudents = allStudents.filter(s => s.status === "Active").length;
  const totalFees      = batches.reduce((s, b) => s + b.fees, 0);
  const avgFees        = batches.length ? Math.round(totalFees / batches.length) : 0;

  // Students per batch (for bar chart)
  const batchStats = batches.map(b => ({
    name:  b.name.length > 14 ? b.name.slice(0,14)+"…" : b.name,
    fullName: b.name,
    count: allStudents.filter(s => s.batchId === b.id).length,
    fees:  b.fees,
    id:    b.id,
  }));
  const maxCount = Math.max(...batchStats.map(b => b.count), 1);

  // Fees distribution
  const feesBuckets = [
    { label:"< ₹20k",   count: batches.filter(b => b.fees < 20000).length,            color: T.accent },
    { label:"₹20k–30k", count: batches.filter(b => b.fees >= 20000 && b.fees < 30000).length, color: T.primaryMid },
    { label:"≥ ₹30k",   count: batches.filter(b => b.fees >= 30000).length,            color: T.primaryDark },
  ];
  const maxBucket = Math.max(...feesBuckets.map(b => b.count), 1);

  // Recent activity
  const recent = [...allStudents]
    .sort((a,b) => (b.enrollmentDate||"").localeCompare(a.enrollmentDate||""))
    .slice(0, 5);

  if (loading) return <Spinner />;

  return (
    <div style={{ padding:"1.5rem", display:"flex", flexDirection:"column", gap:"1.5rem" }}>

      {/* Welcome banner */}
      <div style={{
        background:`linear-gradient(135deg,${T.primaryDark} 0%,${T.primaryMid} 60%,${T.accent} 100%)`,
        borderRadius:16, padding:"1.5rem 2rem",
        display:"flex", justifyContent:"space-between", alignItems:"center",
        boxShadow:`0 8px 32px ${T.primaryDark}44`, flexWrap:"wrap", gap:12,
      }}>
        <div>
          <div style={{ fontSize:11, color:"rgba(255,255,255,.6)", fontWeight:700,
            letterSpacing:".1em", textTransform:"uppercase", marginBottom:6 }}>
            Welcome back
          </div>
          <h1 style={{ color:"#fff", fontSize:24, fontWeight:800, margin:0 }}>
            EduTrack Dashboard
          </h1>
          <p style={{ color:"rgba(255,255,255,.75)", fontSize:13, marginTop:4, margin:0 }}>
            {new Date().toLocaleDateString("en-IN",{weekday:"long",year:"numeric",month:"long",day:"numeric"})}
          </p>
        </div>
        <div style={{ display:"flex", gap:10 }}>
          <div style={{ background:"rgba(255,255,255,.12)", backdropFilter:"blur(8px)",
            borderRadius:12, padding:"10px 16px", textAlign:"center" }}>
            <div style={{ color:"#fff", fontWeight:800, fontSize:22 }}>{batches.length}</div>
            <div style={{ color:"rgba(255,255,255,.7)", fontSize:11 }}>Batches</div>
          </div>
          <div style={{ background:"rgba(255,255,255,.12)", backdropFilter:"blur(8px)",
            borderRadius:12, padding:"10px 16px", textAlign:"center" }}>
            <div style={{ color:"#fff", fontWeight:800, fontSize:22 }}>{totalStudents}</div>
            <div style={{ color:"rgba(255,255,255,.7)", fontSize:11 }}>Students</div>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:12 }}>
        <StatCard label="Total Batches"    value={batches.length}   icon="🎓" accent={T.primary}  sub="Active programs"       onClick={() => setPage("batches")} />
        <StatCard label="Total Students"   value={totalStudents}    icon="👥" accent={T.accent}   sub={`${activeStudents} active`} onClick={() => setPage("students")} />
        <StatCard label="Active Students"  value={activeStudents}   icon="✅" accent={T.green}    sub={`${totalStudents - activeStudents} inactive`} />
        <StatCard label="Avg Batch Fees"   value={batches.length ? `₹${avgFees.toLocaleString("en-IN")}` : "—"} icon="💰" accent={T.orange} sub="Per batch" />
      </div>

      {/* Charts row */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1.5rem" }}>

        {/* Students per batch bar chart */}
        <Card style={{ padding:"1.25rem" }}>
          <div style={{ fontWeight:700, fontSize:15, marginBottom:"1.25rem", display:"flex", justifyContent:"space-between" }}>
            <span>Students per Batch</span>
            <span style={{ fontSize:12, color:T.muted, fontWeight:400 }}>{batches.length} batches</span>
          </div>
          {batchStats.length === 0 ? (
            <div style={{ textAlign:"center", color:T.muted, padding:"2rem", fontSize:13 }}>No batches yet</div>
          ) : (
            <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
              {batchStats.map((b,i) => (
                <div key={i} style={{ cursor:"pointer" }}
                  onClick={() => { setBatchFilter(b.id); setPage("students"); }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5, fontSize:13 }}>
                    <span style={{ fontWeight:500, color:T.text }}>{b.name}</span>
                    <span style={{ color:T.muted, fontWeight:600 }}>{b.count}</span>
                  </div>
                  <div style={{ height:10, background:T.faint, borderRadius:99, overflow:"hidden" }}>
                    <div style={{
                      height:"100%", borderRadius:99,
                      width:`${b.count === 0 ? 2 : (b.count/maxCount)*100}%`,
                      background:`linear-gradient(90deg,${T.primaryDark},${T.accent})`,
                      transition:"width .6s ease",
                    }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Fees distribution */}
        <Card style={{ padding:"1.25rem" }}>
          <div style={{ fontWeight:700, fontSize:15, marginBottom:"1.25rem" }}>Fees Distribution</div>
          <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
            {feesBuckets.map((b,i) => (
              <div key={i}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5, fontSize:13 }}>
                  <span style={{ fontWeight:500 }}>{b.label}</span>
                  <span style={{ fontWeight:700, color:b.color }}>{b.count} batch{b.count!==1?"es":""}</span>
                </div>
                <div style={{ height:14, background:T.faint, borderRadius:99, overflow:"hidden" }}>
                  <div style={{
                    height:"100%", borderRadius:99,
                    width:`${b.count===0 ? 2 : (b.count/maxBucket)*100}%`,
                    background:b.color, transition:"width .6s ease",
                  }} />
                </div>
              </div>
            ))}
          </div>
          <div style={{ marginTop:"1.25rem", padding:"1rem", background:T.faint,
            borderRadius:10, textAlign:"center" }}>
            <div style={{ fontSize:11, color:T.muted, fontWeight:700,
              textTransform:"uppercase", letterSpacing:".05em", marginBottom:4 }}>Total Fees Potential</div>
            <div style={{ fontSize:22, fontWeight:800, color:T.primary }}>
              ₹{totalFees.toLocaleString("en-IN")}
            </div>
          </div>
        </Card>
      </div>

      {/* Recent enrollments */}
      <Card>
        <div style={{ padding:"1rem 1.25rem", borderBottom:`1px solid ${T.border}`,
          fontWeight:700, fontSize:15 }}>
          Recent Enrollments
        </div>
        {recent.length === 0 ? (
          <div style={{ padding:"2rem", textAlign:"center", color:T.muted, fontSize:13 }}>
            No students enrolled yet
          </div>
        ) : (
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
            <thead>
              <tr style={{ background:T.faint }}>
                {["Student","Email","Batch","Date","Status"].map(h => (
                  <th key={h} style={{ padding:"9px 14px", textAlign:"left", fontSize:11,
                    color:T.muted, fontWeight:700, letterSpacing:".05em",
                    textTransform:"uppercase", borderBottom:`1px solid ${T.border}` }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recent.map((s,i) => {
                const batch = batches.find(b => b.id === s.batchId);
                return (
                  <tr key={i}>
                    <td style={{ padding:"11px 14px", fontWeight:600 }}>{s.name}</td>
                    <td style={{ padding:"11px 14px", color:T.muted }}>{s.email}</td>
                    <td style={{ padding:"11px 14px" }}>
                      <span style={{ background:T.primaryLight, color:T.primary,
                        fontSize:11, padding:"3px 8px", borderRadius:6, fontWeight:600 }}>
                        {batch?.name || "—"}
                      </span>
                    </td>
                    <td style={{ padding:"11px 14px", color:T.muted }}>{s.enrollmentDate}</td>
                    <td style={{ padding:"11px 14px" }}>
                      <span style={{
                        background: s.status==="Active" ? T.greenLight : T.faint,
                        color: s.status==="Active" ? T.green : T.muted,
                        fontSize:11, padding:"3px 10px", borderRadius:20, fontWeight:700,
                      }}>{s.status}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}