import { useState, useRef, useEffect } from "react";
import { T } from "../theme";

const BASE = "http://localhost:8080";

// ── Smart response engine using real backend data ────────────────────
async function getSmartResponse(input, user, batches, allStudents, context) {
  const q = input.toLowerCase().trim();
  const { attendance, fees, timetable, notices } = context;

  // ── Greetings ──────────────────────────────────────────
  if (/^(hi|hello|hey|namaste|hii|helo)/.test(q)) {
    return `Hi ${user?.name?.split(" ")[0]}! 👋 I'm **EduBot**. I can help you with:
• 📊 Attendance info
• 💰 Fee status  
• 🗓️ Timetable
• 📢 Notices
• 👥 Student & batch info
• 📚 Study tips

What would you like to know?`;
  }

  // ── Attendance queries ──────────────────────────────────
  if (/attendance|present|absent|percentage|%/.test(q)) {
    if (attendance.length === 0) {
      return "No attendance records found. Please contact your admin to ensure attendance is being marked.";
    }
    const present = attendance.filter(a => a.status === "Present").length;
    const absent  = attendance.filter(a => a.status === "Absent").length;
    const leave   = attendance.filter(a => a.status === "Leave").length;
    const pct     = Math.round((present / attendance.length) * 100);
    const status  = pct >= 75 ? "✅ Good" : "⚠️ Low — needs improvement";

    if (user?.role === "PARENT") {
      return `**${user.childName}'s Attendance:**
• Total days: ${attendance.length}
• Present: ${present} days
• Absent: ${absent} days  
• Leave: ${leave} days
• **Percentage: ${pct}%** — ${status}

${pct < 75 ? "⚠️ Attendance is below 75%. Please ensure your child attends regularly." : "✅ Great attendance! Keep it up."}`;
    }

    return `**Your Attendance Summary:**
• Total classes: ${attendance.length}
• Present: ${present} ✅
• Absent: ${absent} ❌
• Leave: ${leave} 🏖️
• **Overall: ${pct}%** — ${status}

${pct < 75 ? "⚠️ Your attendance is below 75%. Please attend more regularly to avoid issues." : "✅ Great job! Keep maintaining good attendance."}`;
  }

  // ── Fee queries ─────────────────────────────────────────
  if (/fee|fees|payment|paid|pending|due|amount/.test(q)) {
    if (fees.length === 0) {
      return "No fee records found. Please contact admin for fee details.";
    }
    const latest = fees[fees.length - 1];
    const balance = (latest.totalFees || 0) - (latest.amountPaid || 0);

    if (user?.role === "PARENT") {
      return `**${user.childName}'s Fee Details:**
• Total fees: ₹${latest.totalFees?.toLocaleString("en-IN")}
• Amount paid: ₹${latest.amountPaid?.toLocaleString("en-IN")}
• Balance: ₹${balance.toLocaleString("en-IN")}
• Status: **${latest.status}**
• Payment mode: ${latest.mode}
• Date: ${latest.paymentDate}

${latest.status !== "Paid" ? `⚠️ Balance of ₹${balance.toLocaleString("en-IN")} is pending. Please contact admin.` : "✅ All fees are paid!"}`;
    }

    return `**Your Fee Status:**
• Total fees: ₹${latest.totalFees?.toLocaleString("en-IN")}
• Amount paid: ₹${latest.amountPaid?.toLocaleString("en-IN")}
• Balance due: ₹${balance.toLocaleString("en-IN")}
• Status: **${latest.status}**
• Last payment: ${latest.paymentDate} via ${latest.mode}

${latest.status !== "Paid" ? `⚠️ Please pay the remaining ₹${balance.toLocaleString("en-IN")} to the admin.` : "✅ Your fees are fully paid!"}`;
  }

  // ── Timetable queries ───────────────────────────────────
  if (/timetable|schedule|class|classes|today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday/.test(q)) {
    if (timetable.length === 0) {
      return "No timetable has been set up yet. Please check with your admin.";
    }

    const days = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
    const today = new Date().toLocaleDateString("en-IN",{weekday:"long"}).split(",")[0];

    let targetDay = today;
    days.forEach(d => { if (q.includes(d.toLowerCase())) targetDay = d; });
    if (q.includes("tomorrow")) {
      const idx = days.indexOf(today);
      targetDay = days[(idx + 1) % days.length] || today;
    }

    const dayClasses = timetable
      .filter(t => t.day === targetDay)
      .sort((a,b) => a.startTime.localeCompare(b.startTime));

    if (dayClasses.length === 0) {
      return `No classes scheduled for **${targetDay}**. Enjoy your free time! 🎉`;
    }

    let response = `**${targetDay}'s Schedule** (${dayClasses.length} classes):\n`;
    dayClasses.forEach((c, i) => {
      response += `\n${i+1}. **${c.subject}** — ${c.startTime} to ${c.endTime}`;
      if (c.teacher) response += ` | 👤 ${c.teacher}`;
      if (c.room)    response += ` | 📍 ${c.room}`;
    });
    return response;
  }

  // ── Notice queries ──────────────────────────────────────
  if (/notice|announcement|news|update|circular/.test(q)) {
    if (notices.length === 0) {
      return "No notices posted currently. Check back later!";
    }
    const urgent = notices.filter(n => n.priority === "URGENT" || n.priority === "HIGH");
    let response = `**📢 Latest Notices (${notices.length} total):**\n`;
    if (urgent.length > 0) {
      response += `\n🔴 **Urgent (${urgent.length}):**`;
      urgent.slice(0,2).forEach(n => { response += `\n• ${n.title} — ${n.content.slice(0,60)}...`; });
    }
    notices.filter(n => n.priority==="NORMAL"||n.priority==="LOW").slice(0,3).forEach(n => {
      response += `\n• ${n.title}`;
    });
    return response;
  }

  // ── Batch info (admin/teacher) ──────────────────────────
  if (/batch|batches|course|courses/.test(q) && (user?.role==="ADMIN"||user?.role==="TEACHER")) {
    if (batches.length === 0) return "No batches created yet.";
    let response = `**🎓 All Batches (${batches.length}):**\n`;
    batches.forEach((b,i) => {
      const count = allStudents.filter(s => s.batchId === b.id).length;
      response += `\n${i+1}. **${b.name}** — ₹${b.fees.toLocaleString("en-IN")} | ${count} students`;
    });
    return response;
  }

  // ── Student info (admin/teacher) ────────────────────────
  if (/student|students|inactive|active|enrolled/.test(q) && (user?.role==="ADMIN"||user?.role==="TEACHER")) {
    const active   = allStudents.filter(s => s.status==="Active").length;
    const inactive = allStudents.filter(s => s.status==="Inactive").length;

    if (/inactive/.test(q)) {
      const inactiveList = allStudents.filter(s => s.status==="Inactive");
      if (inactiveList.length === 0) return "✅ All students are currently active!";
      let response = `**Inactive Students (${inactiveList.length}):**\n`;
      inactiveList.slice(0,8).forEach(s => {
        const batch = batches.find(b => b.id===s.batchId);
        response += `\n• ${s.name} — ${batch?.name||"Unknown batch"}`;
      });
      return response;
    }

    return `**👥 Student Overview:**
• Total enrolled: ${allStudents.length}
• Active: ${active} ✅
• Inactive: ${inactive} ❌
• Batches: ${batches.length}

${inactive > 0 ? `⚠️ ${inactive} student(s) are inactive. Ask me "which students are inactive?" for details.` : "✅ All students are active!"}`;
  }

  // ── Study tips ──────────────────────────────────────────
  if (/study|tip|tips|exam|learn|prepare|revision|how to study/.test(q)) {
    return `**📚 Study Tips for Better Performance:**

1. **Plan your schedule** — Study 2-3 hours daily, not just before exams
2. **Active recall** — Test yourself instead of just re-reading
3. **Pomodoro technique** — 25 min study, 5 min break
4. **Practice problems** — For coding/math, solve problems daily
5. **Revise regularly** — Review notes within 24 hours of class
6. **Stay consistent** — Small daily effort beats last-minute cramming

**For coding subjects (Java, React, etc.):**
• Build mini projects
• Practice on LeetCode/HackerRank
• Read documentation regularly

💡 Use the **AI Assignment Helper** to generate practice questions for any topic!`;
  }

  // ── Career guidance ─────────────────────────────────────
  if (/career|job|placement|salary|future|developer|engineer|work/.test(q)) {
    const batchName = batches.find(b => b.id === user?.batchId)?.name || "";
    return `**🚀 Career Guidance${batchName ? ` for ${batchName}` : ""}:**

**High-demand skills in 2026:**
• Full Stack (Java + React) → ₹6-15 LPA
• Cloud (AWS/Azure) → ₹8-18 LPA  
• AI/ML with Python → ₹8-20 LPA
• DevOps → ₹8-16 LPA

**Action plan:**
1. Complete your course with 75%+ attendance
2. Build 2-3 projects for GitHub portfolio
3. Practice DSA on LeetCode (100+ problems)
4. Get certified (AWS/Azure/Oracle)
5. Apply on LinkedIn, Naukri, Internshala

**For freshers:**
• Target service companies first (TCS, Infosys, Wipro)
• Then product companies after 1-2 years experience

💪 Stay consistent and you'll land a great job!`;
  }

  // ── Help menu ───────────────────────────────────────────
  if (/help|what can|options|menu/.test(q)) {
    const options = {
      ADMIN:   ["Check batch statistics", "Which students are inactive?", "Show all batches", "Fee collection overview"],
      TEACHER: ["Which students are inactive?", "Show batch schedule", "Attendance overview", "Study tips for students"],
      STUDENT: ["What is my attendance?", "Check my fees", "Today's timetable", "Study tips", "Career guidance"],
      PARENT:  ["My child's attendance", "Fee payment status", "Today's timetable", "Latest notices"],
    };
    const roleOptions = options[user?.role] || options.STUDENT;
    let response = "**I can help you with:**\n";
    roleOptions.forEach(o => { response += `\n• ${o}`; });
    response += "\n\nJust type your question naturally!";
    return response;
  }

  // ── Analytics (admin) ───────────────────────────────────
  if (/analytics|performance|revenue|total fees|statistics|stats/.test(q) && user?.role==="ADMIN") {
    const totalRevenuePotential = batches.reduce((sum, b) => {
      const count = allStudents.filter(s => s.batchId===b.id).length;
      return sum + (b.fees * count);
    }, 0);
    const avgFees = batches.length ? Math.round(batches.reduce((s,b) => s+b.fees,0)/batches.length) : 0;
    const topBatch = [...batches].sort((a,b) => {
      return allStudents.filter(s=>s.batchId===b.id).length - allStudents.filter(s=>s.batchId===a.id).length;
    })[0];

    return `**📊 Institute Analytics:**
• Total batches: ${batches.length}
• Total students: ${allStudents.length}
• Active: ${allStudents.filter(s=>s.status==="Active").length}
• Average batch fees: ₹${avgFees.toLocaleString("en-IN")}
• Total fee potential: ₹${totalRevenuePotential.toLocaleString("en-IN")}
• Most popular batch: **${topBatch?.name || "N/A"}** (${allStudents.filter(s=>s.batchId===topBatch?.id).length} students)`;
  }

  // ── Default response ────────────────────────────────────
  const defaults = [
    `I'm not sure about that. Try asking me about:\n• Your **attendance** or **fees**\n• **Today's timetable**\n• **Study tips** or **career guidance**\n• Type **"help"** to see all options`,
    `Hmm, I didn't catch that. You can ask me about attendance, fees, timetable, or notices. Type "help" for all options!`,
    `I can help with attendance, fees, timetable, and notices. Could you rephrase your question? Or type "help" to see what I can do.`,
  ];
  return defaults[Math.floor(Math.random() * defaults.length)];
}

// ── Quick questions by role ──────────────────────────────────────────
const QUICK_Q = {
  ADMIN:   ["Show all batches", "Which students are inactive?", "Institute analytics", "Fee overview"],
  TEACHER: ["Show attendance overview", "Which students are inactive?", "Study tips", "Today's schedule"],
  STUDENT: ["What is my attendance?", "Check my fees", "Today's timetable", "Career guidance"],
  PARENT:  ["My child's attendance", "Fee payment status", "Today's timetable", "Latest notices"],
};

// ── Main Component ───────────────────────────────────────────────────
export default function AIChatbot({ user, batches, allStudents, open, onClose }) {
  const [messages,  setMessages]  = useState([]);
  const [input,     setInput]     = useState("");
  const [loading,   setLoading]   = useState(false);
  const [showSugg,  setShowSugg]  = useState(true);
  const [context,   setContext]   = useState({ attendance:[], fees:[], timetable:[], notices:[] });
  const bottomRef = useRef(null);
  const inputRef  = useRef(null);

  // Load user-specific context data
  useEffect(() => {
    if (!open || !user) return;
    loadContext();
  }, [open, user]);

  async function loadContext() {
    try {
      const batchId = user.batchId;
      const studentId = user.studentId;
      const [attRes, feesRes, ttRes, noticeRes] = await Promise.all([
        studentId && batchId
          ? fetch(`${BASE}/attendance/student/${studentId}/batch/${batchId}`).then(r=>r.ok?r.json():[]).catch(()=>[])
          : Promise.resolve([]),
        studentId
          ? fetch(`${BASE}/fees/student/${studentId}`).then(r=>r.ok?r.json():[]).catch(()=>[])
          : Promise.resolve([]),
        batchId
          ? fetch(`${BASE}/timetable/batch/${batchId}`).then(r=>r.ok?r.json():[]).catch(()=>[])
          : Promise.resolve([]),
        fetch(`${BASE}/notices`).then(r=>r.ok?r.json():[]).catch(()=>[]),
      ]);
      setContext({
        attendance: Array.isArray(attRes) ? attRes : [],
        fees:       Array.isArray(feesRes) ? feesRes : [],
        timetable:  Array.isArray(ttRes) ? ttRes : [],
        notices:    Array.isArray(noticeRes) ? noticeRes : [],
      });
    } catch {}
  }

  // Init greeting
  useEffect(() => {
    if (open && messages.length === 0) {
      const greet = {
        ADMIN:   `Hi **${user?.name?.split(" ")[0]}**! 👋 I'm **EduBot**. I can show you batch stats, student info, analytics and more. What would you like to know?`,
        TEACHER: `Hello **${user?.name?.split(" ")[0]}**! 👋 I'm **EduBot**. I can help with attendance, student queries and batch management. How can I help?`,
        STUDENT: `Hey **${user?.name?.split(" ")[0]}**! 👋 I'm **EduBot**, your personal assistant! Ask me about your attendance, fees, timetable, study tips or career guidance.`,
        PARENT:  `Hello! 👋 I'm **EduBot**. I can help you track **${user?.childName}'s** attendance, fees, timetable and notices. What would you like to know?`,
      };
      setMessages([{ role:"assistant", content: greet[user?.role] || greet.STUDENT }]);
    }
    if (open) setTimeout(() => inputRef.current?.focus(), 150);
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior:"smooth" });
  }, [messages]);

  async function sendMessage(text) {
    const msg = (text || input).trim();
    if (!msg || loading) return;
    setInput(""); setShowSugg(false);
    setMessages(p => [...p, { role:"user", content:msg }]);
    setLoading(true);
    await new Promise(r => setTimeout(r, 400)); // natural delay
    try {
      const reply = await getSmartResponse(msg, user, batches, allStudents, context);
      setMessages(p => [...p, { role:"assistant", content:reply }]);
    } catch {
      setMessages(p => [...p, { role:"assistant", content:"Something went wrong. Please try again." }]);
    }
    setLoading(false);
  }

  function renderText(text) {
    return text
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.*?)\*/g, "<em>$1</em>")
      .replace(/`([^`]+)`/g, `<code style="background:#f1f5f9;padding:1px 5px;border-radius:3px;font-size:12px;font-family:monospace">$1</code>`)
      .replace(/\n/g, "<br/>");
  }

  function clearChat() {
    setMessages([]);
    setShowSugg(true);
    setTimeout(() => {
      const greet = { ADMIN:"Hi again! How can I help?", TEACHER:"What do you need?",
        STUDENT:"Ready to help! 📚", PARENT:"Hello! How can I assist?" };
      setMessages([{ role:"assistant", content: greet[user?.role] || "Hi! How can I help?" }]);
    }, 50);
  }

  const suggestions = QUICK_Q[user?.role] || QUICK_Q.STUDENT;

  if (!open) return null;

  return (
    <>
      <div onClick={onClose} style={{ position:"fixed", inset:0, zIndex:998 }} />
      <div style={{
        position:"fixed", bottom:90, right:24,
        width:390, height:560,
        background:"#fff", borderRadius:20,
        boxShadow:"0 24px 64px rgba(0,0,0,.2)",
        zIndex:999, display:"flex", flexDirection:"column",
        overflow:"hidden", border:`1px solid ${T.border}`,
        animation:"chatIn .25s cubic-bezier(.4,0,.2,1)",
      }}>
        {/* Header */}
        <div style={{
          background:`linear-gradient(135deg,${T.primaryDark} 0%,${T.primaryMid} 60%,${T.accent} 100%)`,
          padding:"12px 14px", display:"flex", alignItems:"center", gap:10, flexShrink:0,
        }}>
          <div style={{ width:38, height:38, borderRadius:10, flexShrink:0,
            background:"rgba(255,255,255,.15)", display:"grid", placeItems:"center", fontSize:20 }}>
            🤖
          </div>
          <div style={{ flex:1 }}>
            <div style={{ color:"#fff", fontWeight:700, fontSize:14, lineHeight:1.2 }}>EduBot</div>
            <div style={{ color:"rgba(255,255,255,.7)", fontSize:11, display:"flex", alignItems:"center", gap:4, marginTop:2 }}>
              <span style={{ width:6, height:6, borderRadius:"50%", background:"#4ade80", display:"inline-block" }} />
              Online · Smart Assistant · Free
            </div>
          </div>
          <div style={{ display:"flex", gap:6 }}>
            <button onClick={clearChat} title="Clear chat" style={{
              background:"rgba(255,255,255,.15)", border:"none", color:"#fff",
              width:28, height:28, borderRadius:7, cursor:"pointer",
              display:"grid", placeItems:"center", fontSize:13,
            }}>🗑</button>
            <button onClick={onClose} style={{
              background:"rgba(255,255,255,.15)", border:"none", color:"#fff",
              width:28, height:28, borderRadius:7, cursor:"pointer",
              display:"grid", placeItems:"center", fontSize:14,
            }}>✕</button>
          </div>
        </div>

        {/* Role banner */}
        <div style={{
          background:T.primaryLight, padding:"6px 14px", fontSize:11,
          color:T.primary, fontWeight:600, borderBottom:`1px solid ${T.border}`,
          display:"flex", alignItems:"center", gap:6, flexShrink:0,
        }}>
          <span>{{ADMIN:"👑",TEACHER:"👩‍🏫",STUDENT:"🎓",PARENT:"👨‍👩‍👦"}[user?.role]||"👤"}</span>
          {user?.role==="STUDENT" && "Your attendance, fees, timetable & study guide"}
          {user?.role==="PARENT"  && `Tracking ${user?.childName}'s progress`}
          {user?.role==="TEACHER" && "Batch management & student support"}
          {user?.role==="ADMIN"   && "Full institute overview"}
        </div>

        {/* Messages */}
        <div style={{ flex:1, overflowY:"auto", padding:"12px",
          display:"flex", flexDirection:"column", gap:10 }}>
          {messages.map((m, i) => (
            <div key={i} style={{
              display:"flex",
              justifyContent: m.role==="user" ? "flex-end" : "flex-start",
              gap:8, alignItems:"flex-end",
            }}>
              {m.role==="assistant" && (
                <div style={{ width:28, height:28, borderRadius:8, flexShrink:0,
                  background:T.primaryLight, display:"grid", placeItems:"center", fontSize:14 }}>🤖</div>
              )}
              <div style={{
                maxWidth:"80%", padding:"10px 13px", borderRadius:16,
                borderBottomLeftRadius:  m.role==="assistant" ? 4 : 16,
                borderBottomRightRadius: m.role==="user"      ? 4 : 16,
                background: m.role==="user"
                  ? `linear-gradient(135deg,${T.primaryDark},${T.primaryMid})`
                  : T.faint,
                color: m.role==="user" ? "#fff" : T.text,
                fontSize:13, lineHeight:1.6,
              }}
                dangerouslySetInnerHTML={{ __html: renderText(m.content) }}
              />
              {m.role==="user" && (
                <div style={{ width:28, height:28, borderRadius:8, flexShrink:0,
                  background:`linear-gradient(135deg,${T.primaryDark},${T.accent})`,
                  display:"grid", placeItems:"center",
                  color:"#fff", fontSize:12, fontWeight:700 }}>
                  {user?.name?.[0]}
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div style={{ display:"flex", gap:8, alignItems:"flex-end" }}>
              <div style={{ width:28, height:28, borderRadius:8, background:T.primaryLight,
                display:"grid", placeItems:"center", fontSize:14 }}>🤖</div>
              <div style={{ background:T.faint, padding:"12px 16px", borderRadius:16,
                borderBottomLeftRadius:4, display:"flex", gap:4, alignItems:"center" }}>
                {[0,1,2].map(i=>(
                  <span key={i} style={{
                    width:7, height:7, borderRadius:"50%", background:T.primaryMid,
                    animation:`bounce .9s ${i*0.18}s infinite ease-in-out`,
                    display:"inline-block",
                  }} />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Suggestions */}
        {showSugg && messages.length <= 1 && (
          <div style={{ padding:"8px 12px", borderTop:`1px solid ${T.border}`, flexShrink:0 }}>
            <div style={{ fontSize:10, color:T.muted, fontWeight:700, marginBottom:6,
              textTransform:"uppercase", letterSpacing:".06em" }}>Quick questions</div>
            <div style={{ display:"flex", flexWrap:"wrap", gap:5 }}>
              {suggestions.map((s, i) => (
                <button key={i} onClick={() => sendMessage(s)} style={{
                  background:T.primaryLight, color:T.primary, border:"none",
                  padding:"4px 10px", borderRadius:20, fontSize:11,
                  cursor:"pointer", fontWeight:500,
                }}>{s}</button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div style={{ padding:"10px 12px", borderTop:`1px solid ${T.border}`,
          display:"flex", gap:8, alignItems:"center", flexShrink:0, background:"#fff" }}>
          <input ref={inputRef} value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key==="Enter" && !e.shiftKey && sendMessage()}
            placeholder="Ask EduBot anything…"
            style={{ flex:1, height:40, border:`1.5px solid ${T.border}`,
              borderRadius:10, padding:"0 12px", fontSize:13,
              color:T.text, background:"#fff", outline:"none" }}
            onFocus={e=>e.target.style.borderColor=T.primaryMid}
            onBlur={e=>e.target.style.borderColor=T.border}
          />
          <button onClick={() => sendMessage()} disabled={loading||!input.trim()} style={{
            width:40, height:40, borderRadius:10, border:"none",
            cursor:input.trim()?"pointer":"not-allowed",
            background:input.trim()?`linear-gradient(135deg,${T.primaryDark},${T.primaryMid})`:T.faint,
            color:input.trim()?"#fff":T.muted,
            display:"grid", placeItems:"center", fontSize:17,
            transition:"all .15s", flexShrink:0,
          }}>➤</button>
        </div>
      </div>
      <style>{`
        @keyframes chatIn  { from{opacity:0;transform:translateY(16px) scale(.97)} to{opacity:1;transform:translateY(0) scale(1)} }
        @keyframes bounce  { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-7px)} }
      `}</style>
    </>
  );
}