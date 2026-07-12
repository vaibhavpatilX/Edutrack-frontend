import { useState } from "react";
import { T } from "../theme";
import { useTranslation } from "react-i18next"; // <-- ADDED
import LanguageSwitcher from "../components/LanguageSwitcher"; // <-- ADDED

// Staff credentials (hardcoded for demo)
const STAFF_USERS = [
  { username:"admin",   password:"admin123",   role:"ADMIN",   name:"Admin User"   },
  { username:"teacher", password:"teacher123", role:"TEACHER", name:"Teacher User" },
];

const PORTALS = [
  { key:"staff",   label:"Staff",   icon:"👔", desc:"Admin & Teachers"  },
  { key:"student", label:"Student", icon:"🎓", desc:"Student Portal"    },
  { key:"parent",  label:"Parent",  icon:"👨‍👩‍👦", desc:"Parent Portal"     },
];

export default function Login({ onLogin }) {
  const { t } = useTranslation(); // <-- ADDED Hook

  const [portal,   setPortal]  = useState("staff");
  const [username, setUsername]= useState("");
  const [password, setPassword]= useState("");
  const [email,    setEmail]   = useState("");
  const [phone,    setPhone]   = useState("");
  const [showPass, setShowPass]= useState(false);
  const [error,    setError]   = useState("");
  const [loading,  setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError(""); setLoading(true);
    await new Promise(r => setTimeout(r, 700));

    if (portal === "staff") {
      const user = STAFF_USERS.find(u => u.username===username && u.password===password);
      if (user) { onLogin(user); }
      else { setError(t("invalidCreds", "Invalid username or password.")); }

    } else if (portal === "student") {
      // Look up student by email from backend
      try {
        const r = await fetch(`http://localhost:8080/batches`);
        const batches = await r.json();
        const results = await Promise.all(
          batches.map(b => fetch(`http://localhost:8080/students/batch/${b.id}`).then(r=>r.json()))
        );
        const students = results.flat();
        const found = students.find(s =>
          s.email.toLowerCase() === email.toLowerCase() &&
          s.phone === phone
        );
        if (found) {
          onLogin({
            name: found.name,
            role: "STUDENT",
            studentId: found.id,
            batchId: found.batchId,
            email: found.email,
          });
        } else {
          setError(t("noStudentFound", "No student found with that email and phone. Contact your admin."));
        }
      } catch {
        setError(t("serverError", "Cannot connect to server. Make sure Spring Boot is running."));
      }

    } else if (portal === "parent") {
      // Look up by child's email + parent phone
      try {
        const r = await fetch(`http://localhost:8080/batches`);
        const batches = await r.json();
        const results = await Promise.all(
          batches.map(b => fetch(`http://localhost:8080/students/batch/${b.id}`).then(r=>r.json()))
        );
        const students = results.flat();
        const found = students.find(s =>
          s.email.toLowerCase() === email.toLowerCase()
        );
        if (found) {
          onLogin({
            name: `Parent of ${found.name}`,
            role: "PARENT",
            studentId: found.id,
            batchId: found.batchId,
            childName: found.name,
            email: found.email,
          });
        } else {
          setError(t("noParentFound", "No student found with that email. Contact admin."));
        }
      } catch {
        setError(t("serverError", "Cannot connect to server. Make sure Spring Boot is running."));
      }
    }

    setLoading(false);
  }

  const p = PORTALS.find(p=>p.key===portal);

  return (
    <div style={{
      minHeight:"100vh",
      background:`linear-gradient(135deg,${T.primaryDark} 0%,${T.primaryMid} 55%,${T.accent} 100%)`,
      display:"grid", placeItems:"center", padding:"1rem",
      fontFamily:"'Segoe UI',system-ui,sans-serif",
      position:"relative", overflow:"hidden",
    }}>
      
      {/* <-- ADDED: Sleek Language Switcher Top Right --> */}
      <div style={{ position: "absolute", top: 24, right: 24, zIndex: 50 }}>
        <LanguageSwitcher />
      </div>

      {/* Decorative circles */}
      {[[-80,-80,280],[-120,null,380,true],[null,-60,340,false,true]].map(([topPos,leftPos,size,right,bottom],i)=>(
        <div key={i} style={{
          position:"fixed",
          top: bottom ? undefined : topPos,
          bottom: bottom ? -100 : undefined,
          left: right ? undefined : leftPos,
          right: right ? -60 : undefined,
          width:size, height:size, borderRadius:"50%",
          background:"rgba(255,255,255,.05)", pointerEvents:"none",
        }} />
      ))}

      <div style={{ width:"100%", maxWidth:440, animation:"fadeUp .4s ease", position:"relative", zIndex:1 }}>

        {/* Logo */}
        <div style={{ textAlign:"center", marginBottom:"1.75rem" }}>
          <div style={{
            width:68, height:68, borderRadius:20,
            background:"rgba(255,255,255,.15)", backdropFilter:"blur(10px)",
            display:"grid", placeItems:"center", fontSize:34,
            margin:"0 auto 1rem", border:"1px solid rgba(255,255,255,.25)",
            boxShadow:"0 8px 32px rgba(0,0,0,.1)",
          }}>🎓</div>
          <h1 style={{ color:"#fff", fontSize:28, fontWeight:800, margin:0, letterSpacing:"-.3px" }}>EduTrack</h1>
          <p style={{ color:"rgba(255,255,255,.65)", fontSize:13, marginTop:4 }}>{t("subheading", "MarvellousPortal · Education Platform")}</p>
        </div>

        {/* Portal selector */}
        <div style={{
          background:"rgba(255,255,255,.1)", backdropFilter:"blur(10px)",
          borderRadius:14, padding:5, display:"flex", gap:4,
          marginBottom:"1.25rem", border:"1px solid rgba(255,255,255,.15)",
        }}>
          {PORTALS.map(po=>(
            <button key={po.key} onClick={()=>{setPortal(po.key);setError("");setUsername("");setPassword("");setEmail("");setPhone("");}}
              style={{
                flex:1, padding:"9px 4px", border:"none", borderRadius:10, cursor:"pointer",
                background: portal===po.key ? "#fff" : "transparent",
                color: portal===po.key ? T.primaryDark : "rgba(255,255,255,.75)",
                fontWeight: portal===po.key ? 700 : 500,
                fontSize:13, transition:"all .2s",
                display:"flex", flexDirection:"column", alignItems:"center", gap:2,
              }}>
              <span style={{ fontSize:18 }}>{po.icon}</span>
              <span style={{ fontSize:11 }}>{t(po.key, po.label)}</span>
            </button>
          ))}
        </div>

        {/* Login card */}
        <div style={{
          background:"rgba(255,255,255,.97)", borderRadius:20,
          padding:"1.75rem", boxShadow:"0 24px 64px rgba(0,0,0,.2)",
          border:"1px solid rgba(255,255,255,.6)",
        }}>
          <div style={{ marginBottom:"1.25rem" }}>
            <h2 style={{ fontWeight:700, fontSize:19, color:T.text, marginBottom:4 }}>
              {p.icon} {t(`${portal}Desc`, p.desc)} {t("loginText", "Login")}
            </h2>
            <p style={{ color:T.muted, fontSize:13 }}>
              {portal==="staff"   && t("staffHint", "Sign in with your staff credentials")}
              {portal==="student" && t("studentHint", "Enter your registered email and phone number")}
              {portal==="parent"  && t("parentHint", "Enter your child's registered email to access their portal")}
            </p>
          </div>

          <form onSubmit={handleLogin} style={{ display:"flex", flexDirection:"column", gap:12 }}>

            {portal==="staff" && (
              <>
                <div>
                  <label style={S.label}>{t("username", "Username")}</label>
                  <input value={username} onChange={e=>setUsername(e.target.value)}
                    placeholder="admin or teacher" autoComplete="username" style={S.input}
                    onFocus={e=>e.target.style.borderColor=T.primaryMid}
                    onBlur={e=>e.target.style.borderColor=T.border} />
                </div>
                <div>
                  <label style={S.label}>{t("password", "Password")}</label>
                  <div style={{ position:"relative" }}>
                    <input value={password} onChange={e=>setPassword(e.target.value)}
                      type={showPass?"text":"password"} placeholder={t("enterPassword", "Enter password")}
                      autoComplete="current-password"
                      style={{ ...S.input, paddingRight:44 }}
                      onFocus={e=>e.target.style.borderColor=T.primaryMid}
                      onBlur={e=>e.target.style.borderColor=T.border} />
                    <button type="button" onClick={()=>setShowPass(p=>!p)} style={{
                      position:"absolute", right:12, top:"50%", transform:"translateY(-50%)",
                      background:"none", border:"none", cursor:"pointer", fontSize:16, color:T.muted,
                    }}>{showPass?"🙈":"👁️"}</button>
                  </div>
                </div>
              </>
            )}

            {(portal==="student"||portal==="parent") && (
              <div>
                <label style={S.label}>
                  {portal==="parent" ? t("childEmailLabel", "Child's Registered Email") : t("emailLabel", "Registered Email")}
                </label>
                <input value={email} onChange={e=>setEmail(e.target.value)}
                  type="email" placeholder="your@email.com" style={S.input}
                  onFocus={e=>e.target.style.borderColor=T.primaryMid}
                  onBlur={e=>e.target.style.borderColor=T.border} />
              </div>
            )}

            {portal==="student" && (
              <div>
                <label style={S.label}>{t("phoneLabel", "Phone Number (registered)")}</label>
                <input value={phone} onChange={e=>setPhone(e.target.value)}
                  placeholder="10-digit phone" style={S.input}
                  onFocus={e=>e.target.style.borderColor=T.primaryMid}
                  onBlur={e=>e.target.style.borderColor=T.border} />
              </div>
            )}

            {error && (
              <div style={{ background:T.redLight, color:T.red, padding:"10px 14px",
                borderRadius:8, fontSize:13, fontWeight:500, display:"flex", gap:8 }}>
                ⚠️ {error}
              </div>
            )}

            <button type="submit"
              disabled={loading || (portal==="staff"&&(!username||!password)) || ((portal==="student"||portal==="parent")&&!email)}
              style={{
                height:46, marginTop:4,
                background: `linear-gradient(135deg,${T.primaryDark},${T.primaryMid})`,
                color:"#fff", border:"none", borderRadius:10,
                fontWeight:700, fontSize:15, cursor:"pointer",
                display:"flex", alignItems:"center", justifyContent:"center", gap:8,
                opacity: loading ? .7 : 1, transition:"opacity .15s",
              }}>
              {loading ? (
                <>
                  <span style={{ width:18, height:18, border:"2px solid rgba(255,255,255,.4)",
                    borderTopColor:"#fff", borderRadius:"50%",
                    animation:"spin .7s linear infinite", display:"inline-block" }} />
                  {t("signingIn", "Signing in…")}
                </>
              ) : `${t("signInAs", "Sign in as")} ${t(p.key, p.label)} →`}
            </button>
          </form>

          {/* Demo hint */}
          {portal==="staff" && (
            <div style={{ marginTop:"1.25rem", padding:"12px 14px",
              background:T.primaryLight, borderRadius:10, fontSize:12 }}>
              <div style={{ fontWeight:700, color:T.primary, marginBottom:6 }}>🔑 {t("demoCreds", "Demo credentials:")}</div>
              <div style={{ color:T.textSub, display:"flex", flexDirection:"column", gap:3 }}>
                <span>👑 <strong>admin</strong> / admin123 → Full access</span>
                <span>👩‍🏫 <strong>teacher</strong> / teacher123 → Teaching access</span>
              </div>
            </div>
          )}
          {portal==="student" && (
            <div style={{ marginTop:"1.25rem", padding:"12px 14px",
              background:T.primaryLight, borderRadius:10, fontSize:12, color:T.textSub }}>
              💡 Use the <strong>email and phone number</strong> that was registered by your admin when you were enrolled.
            </div>
          )}
          {portal==="parent" && (
            <div style={{ marginTop:"1.25rem", padding:"12px 14px",
              background:T.primaryLight, borderRadius:10, fontSize:12, color:T.textSub }}>
              💡 Enter your <strong>child's registered email</strong> to access their attendance, fees and progress.
            </div>
          )}
        </div>

        <p style={{ textAlign:"center", color:"rgba(255,255,255,.4)", fontSize:12, marginTop:"1.25rem" }}>
          EduTrack · MarvellousPortal · © 2026 · Powered by Claude AI 🤖
        </p>
      </div>

      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        @keyframes spin   { to{transform:rotate(360deg)} }
      `}</style>
    </div>
  );
}

const S = {
  label: { display:"block", fontSize:12, fontWeight:600, color:"#475569", marginBottom:5 },
  input: { width:"100%", height:44, border:`1.5px solid #E2E8F0`, borderRadius:10,
    padding:"0 14px", fontSize:14, color:"#0F172A", background:"#fff",
    outline:"none", transition:"border-color .15s", fontFamily:"inherit" },
};