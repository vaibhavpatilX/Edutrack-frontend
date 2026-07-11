import { T } from "../theme";
import { Card, Spinner } from "../components/UI";

function Bar({ label, value, max, color, subLabel }) {
  const pct = max ? (value / max) * 100 : 0;
  return (
    <div style={{ marginBottom:14 }}>
      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5, fontSize:13 }}>
        <span style={{ fontWeight:500, color:T.text }}>{label}</span>
        <span style={{ fontWeight:700, color }}>{subLabel || value}</span>
      </div>
      <div style={{ height:12, background:T.faint, borderRadius:99, overflow:"hidden" }}>
        <div style={{ height:"100%", width:`${Math.max(pct,2)}%`,
          background:color, borderRadius:99, transition:"width .7s ease" }} />
      </div>
    </div>
  );
}

function DonutSegment({ value, total, color, label }) {
  const pct = total ? Math.round((value/total)*100) : 0;
  return (
    <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
      <div style={{ width:12, height:12, borderRadius:3, background:color, flexShrink:0 }} />
      <span style={{ flex:1, fontSize:13, color:T.text }}>{label}</span>
      <span style={{ fontSize:13, fontWeight:700, color }}>{value}</span>
      <span style={{ fontSize:11, color:T.muted, minWidth:36, textAlign:"right" }}>{pct}%</span>
    </div>
  );
}

export default function AnalyticsPage({ batches, allStudents, loading }) {
  if (loading) return <Spinner />;

  // ── enrollment by month ──────────────────────────────────────
  const byMonth = {};
  allStudents.forEach(s => {
    if (!s.enrollmentDate) return;
    const month = s.enrollmentDate.slice(0,7); // "YYYY-MM"
    byMonth[month] = (byMonth[month]||0) + 1;
  });
  const months = Object.keys(byMonth).sort().slice(-6);
  const maxMonth = Math.max(...months.map(m=>byMonth[m]),1);

  // ── students per batch ───────────────────────────────────────
  const batchStats = batches.map(b => ({
    name: b.name,
    count: allStudents.filter(s=>s.batchId===b.id).length,
    fees: b.fees,
    active: allStudents.filter(s=>s.batchId===b.id&&s.status==="Active").length,
  })).sort((a,b)=>b.count-a.count);
  const maxStudents = Math.max(...batchStats.map(b=>b.count),1);

  // ── status breakdown ─────────────────────────────────────────
  const active   = allStudents.filter(s=>s.status==="Active").length;
  const inactive = allStudents.length - active;

  // ── fees potential ───────────────────────────────────────────
  const totalFeePotential = batches.reduce((s,b)=>{
    const count = allStudents.filter(st=>st.batchId===b.id).length;
    return s + (b.fees*count);
  },0);

  // ── top performing batches (by student count) ────────────────
  const topBatches = [...batchStats].slice(0,5);

  // ── batch size category ──────────────────────────────────────
  const small  = batchStats.filter(b=>b.count<5).length;
  const medium = batchStats.filter(b=>b.count>=5&&b.count<10).length;
  const large  = batchStats.filter(b=>b.count>=10).length;

  // ── format month label ───────────────────────────────────────
  function fmtMonth(ym) {
    const [y,m] = ym.split("-");
    return new Date(+y,+m-1).toLocaleString("en-IN",{month:"short",year:"2-digit"});
  }

  return (
    <div style={{ padding:"1.5rem", display:"flex", flexDirection:"column", gap:"1.5rem" }}>

      {/* Header */}
      <div>
        <h2 style={{ fontWeight:800, fontSize:22, color:T.text }}>📊 Analytics</h2>
        <p style={{ color:T.muted, fontSize:13 }}>Insights and performance metrics</p>
      </div>

      {/* KPI row */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))", gap:12 }}>
        {[
          { icon:"🎓", label:"Total Batches",     value:batches.length,         color:T.primary,  bg:T.primaryLight },
          { icon:"👥", label:"Total Students",    value:allStudents.length,     color:T.accent,   bg:`${T.accent}18` },
          { icon:"✅", label:"Active Students",   value:active,                 color:T.green,    bg:T.greenLight },
          { icon:"💰", label:"Fee Potential",     value:`₹${Math.round(totalFeePotential/1000)}k`, color:T.orange, bg:T.orangeLight },
          { icon:"📈", label:"Avg Students/Batch",value:batches.length?Math.round(allStudents.length/batches.length):0, color:T.purple, bg:T.purpleLight },
        ].map(s=>(
          <div key={s.label} style={{ background:s.bg, border:`1px solid ${s.color}22`,
            borderRadius:14, padding:"14px 16px",
            display:"flex", alignItems:"center", gap:12 }}>
            <span style={{ fontSize:26 }}>{s.icon}</span>
            <div>
              <div style={{ fontSize:10, color:s.color, fontWeight:700,
                textTransform:"uppercase", letterSpacing:".06em" }}>{s.label}</div>
              <div style={{ fontSize:22, fontWeight:800, color:T.text, marginTop:2 }}>{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"1.5rem" }}>

        {/* Monthly enrollments */}
        <Card style={{ padding:"1.25rem" }}>
          <div style={{ fontWeight:700, fontSize:15, marginBottom:4 }}>Monthly Enrollments</div>
          <div style={{ fontSize:12, color:T.muted, marginBottom:"1.25rem" }}>Last 6 months</div>
          {months.length===0 ? (
            <div style={{ textAlign:"center", color:T.muted, padding:"2rem", fontSize:13 }}>No enrollment data yet</div>
          ) : months.map(m=>(
            <Bar key={m} label={fmtMonth(m)} value={byMonth[m]} max={maxMonth}
              color={`linear-gradient(90deg,${T.primaryDark},${T.accent})`}
              subLabel={`${byMonth[m]} students`} />
          ))}
        </Card>

        {/* Students per batch */}
        <Card style={{ padding:"1.25rem" }}>
          <div style={{ fontWeight:700, fontSize:15, marginBottom:4 }}>Students per Batch</div>
          <div style={{ fontSize:12, color:T.muted, marginBottom:"1.25rem" }}>Top {Math.min(5,batches.length)} batches</div>
          {topBatches.length===0 ? (
            <div style={{ textAlign:"center", color:T.muted, padding:"2rem", fontSize:13 }}>No batch data yet</div>
          ) : topBatches.map((b,i)=>(
            <Bar key={i} label={b.name} value={b.count} max={maxStudents}
              color={[T.primaryDark,T.primaryMid,T.accent,T.green,T.purple][i%5]}
              subLabel={`${b.count} students`} />
          ))}
        </Card>
      </div>

      {/* Second row */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"1.5rem" }}>

        {/* Student status */}
        <Card style={{ padding:"1.25rem" }}>
          <div style={{ fontWeight:700, fontSize:15, marginBottom:"1.25rem" }}>Student Status</div>
          <div style={{ position:"relative", width:120, height:120, margin:"0 auto 1.25rem" }}>
            <svg viewBox="0 0 36 36" style={{ transform:"rotate(-90deg)", width:"100%", height:"100%" }}>
              <circle cx="18" cy="18" r="15.9" fill="none" stroke={T.faint} strokeWidth="3.5" />
              {allStudents.length > 0 && (
                <>
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke={T.green} strokeWidth="3.5"
                    strokeDasharray={`${(active/allStudents.length)*100} 100`} strokeLinecap="round" />
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke={T.redLight} strokeWidth="3.5"
                    strokeDasharray={`${(inactive/allStudents.length)*100} 100`}
                    strokeDashoffset={`-${(active/allStudents.length)*100}`} strokeLinecap="round" />
                </>
              )}
            </svg>
            <div style={{ position:"absolute", inset:0, display:"grid", placeItems:"center",
              fontWeight:800, fontSize:20, color:T.text }}>
              {allStudents.length}
            </div>
          </div>
          <DonutSegment value={active}   total={allStudents.length} color={T.green}  label="Active"   />
          <DonutSegment value={inactive} total={allStudents.length} color={T.muted}  label="Inactive" />
        </Card>

        {/* Batch size distribution */}
        <Card style={{ padding:"1.25rem" }}>
          <div style={{ fontWeight:700, fontSize:15, marginBottom:"1.25rem" }}>Batch Size Distribution</div>
          <DonutSegment value={small}  total={batches.length} color={T.accent}      label="Small (< 5)"    />
          <DonutSegment value={medium} total={batches.length} color={T.primaryMid}  label="Medium (5–10)"  />
          <DonutSegment value={large}  total={batches.length} color={T.primaryDark} label="Large (10+)"    />
          <div style={{ marginTop:"1rem", padding:"10px 14px", background:T.faint, borderRadius:10,
            display:"flex", flexDirection:"column", gap:4 }}>
            <div style={{ fontSize:11, color:T.muted, fontWeight:700, textTransform:"uppercase", letterSpacing:".06em" }}>
              Largest batch
            </div>
            <div style={{ fontWeight:700, fontSize:14, color:T.text }}>
              {batchStats[0]?.name||"—"} ({batchStats[0]?.count||0} students)
            </div>
          </div>
        </Card>

        {/* Fees per batch */}
        <Card style={{ padding:"1.25rem" }}>
          <div style={{ fontWeight:700, fontSize:15, marginBottom:4 }}>Fees Breakdown</div>
          <div style={{ fontSize:12, color:T.muted, marginBottom:"1.25rem" }}>By batch potential</div>
          {batchStats.slice(0,5).map((b,i)=>{
            const potential = b.fees*b.count;
            const max = batchStats[0].fees*batchStats[0].count || 1;
            return (
              <div key={i} style={{ marginBottom:10 }}>
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, marginBottom:3 }}>
                  <span style={{ color:T.text, fontWeight:500 }}>{b.name}</span>
                  <span style={{ color:T.green, fontWeight:700 }}>
                    ₹{(potential/1000).toFixed(0)}k
                  </span>
                </div>
                <div style={{ height:8, background:T.faint, borderRadius:99, overflow:"hidden" }}>
                  <div style={{ height:"100%", width:`${(potential/max)*100}%`,
                    background:T.green, borderRadius:99, transition:"width .7s" }} />
                </div>
              </div>
            );
          })}
          <div style={{ marginTop:"1rem", padding:"10px 14px", background:T.greenLight,
            borderRadius:10, textAlign:"center" }}>
            <div style={{ fontSize:11, color:T.green, fontWeight:700,
              textTransform:"uppercase", letterSpacing:".06em" }}>Total Potential</div>
            <div style={{ fontSize:20, fontWeight:800, color:T.green, marginTop:2 }}>
              ₹{totalFeePotential.toLocaleString("en-IN")}
            </div>
          </div>
        </Card>
      </div>

      {/* Batch performance table */}
      <Card>
        <div style={{ padding:"1rem 1.25rem", borderBottom:`1px solid ${T.border}`,
          fontWeight:700, fontSize:15 }}>Batch Performance Overview</div>
        <div style={{ overflowX:"auto" }}>
          <table style={{ width:"100%", borderCollapse:"collapse", fontSize:13 }}>
            <thead>
              <tr style={{ background:T.faint }}>
                {["Batch","Fees","Students","Active","Inactive","Fee Potential","Occupancy"].map(h=>(
                  <th key={h} style={{ padding:"10px 14px", textAlign:"left", fontSize:11,
                    color:T.muted, fontWeight:700, letterSpacing:".05em",
                    textTransform:"uppercase", borderBottom:`1px solid ${T.border}` }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {batchStats.map((b,i)=>(
                <tr key={i}
                  style={{ background:i%2===0?"#fff":T.faint }}
                  onMouseEnter={e=>e.currentTarget.style.background=T.primaryLight+"33"}
                  onMouseLeave={e=>e.currentTarget.style.background=i%2===0?"#fff":T.faint}>
                  <td style={{ padding:"11px 14px", fontWeight:600 }}>{b.name}</td>
                  <td style={{ padding:"11px 14px", color:T.green, fontWeight:700 }}>
                    ₹{b.fees.toLocaleString("en-IN")}
                  </td>
                  <td style={{ padding:"11px 14px", fontWeight:700 }}>{b.count}</td>
                  <td style={{ padding:"11px 14px" }}>
                    <span style={{ background:T.greenLight, color:T.green,
                      padding:"3px 8px", borderRadius:6, fontSize:11, fontWeight:700 }}>{b.active}</span>
                  </td>
                  <td style={{ padding:"11px 14px" }}>
                    <span style={{ background:T.faint, color:T.muted,
                      padding:"3px 8px", borderRadius:6, fontSize:11, fontWeight:700 }}>{b.count-b.active}</span>
                  </td>
                  <td style={{ padding:"11px 14px", color:T.orange, fontWeight:700 }}>
                    ₹{(b.fees*b.count).toLocaleString("en-IN")}
                  </td>
                  <td style={{ padding:"11px 14px", minWidth:120 }}>
                    <div style={{ height:8, background:T.faint, borderRadius:99, overflow:"hidden", marginBottom:3 }}>
                      <div style={{ height:"100%",
                        width:`${b.count===0?0:Math.min(100,Math.round((b.active/b.count)*100))}%`,
                        background:T.primary, borderRadius:99 }} />
                    </div>
                    <span style={{ fontSize:10, color:T.muted }}>
                      {b.count===0?0:Math.round((b.active/b.count)*100)}% active
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}