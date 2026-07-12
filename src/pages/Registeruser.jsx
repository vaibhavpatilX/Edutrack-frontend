import { useState } from "react";
import { T } from "../theme";
import { Card, Btn, Input, Select, Modal } from "../components/UI";
import { authApi } from "../api";
import { useApp } from "../AppContext";

const ROLES = [
  { value:"ADMIN",   label:"👑 Admin",   desc:"Full access to everything" },
  { value:"TEACHER", label:"👩‍🏫 Teacher", desc:"Mark attendance, manage batches" },
  { value:"STUDENT", label:"🎓 Student", desc:"View own attendance, fees, timetable" },
  { value:"PARENT",  label:"👨‍👩‍👦 Parent",  desc:"Track child's progress" },
];

const EMPTY = {
  name:"", username:"", email:"", password:"",
  role:"TEACHER", studentId:"", batchId:"",
};

export default function RegisterUserPage({ batches, allStudents }) {
  const { addToast, addNotif } = useApp();
  const [form,     setForm]    = useState(EMPTY);
  const [errors,   setErrors]  = useState({});
  const [saving,   setSaving]  = useState(false);
  const [success,  setSuccess] = useState(null);
  const [showPass, setShowPass]= useState(false);
  const [history,  setHistory] = useState([]);

  function validate() {
    const e = {};
    if (!form.name.trim())     e.name     = "Full name required";
    if (!form.username.trim()) e.username = "Username required";
    if (!form.email.includes("@")) e.email = "Valid email required";
    if (form.password.length < 6) e.password = "Min 6 characters";
    if ((form.role==="STUDENT"||form.role==="PARENT") && !form.studentId)
      e.studentId = "Select a student";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    setSaving(true); setSuccess(null);
    try {
      const res = await authApi.register(form);
      addToast(`Account created for ${form.name}!`, "success");
      addNotif(`New ${form.role} account: ${form.name}`, "info");
      setSuccess({ name: form.name, role: form.role, username: form.username });
      setHistory(h => [{ ...form, createdAt: new Date().toLocaleString("en-IN") }, ...h].slice(0,20));
      setForm(EMPTY);
      setErrors({});
    } catch (err) {
      addToast(err.message || "Registration failed", "error");
      setErrors({ general: err.message });
    } finally { setSaving(false); }
  }

  // Auto-fill student details when student selected
  function handleStudentSelect(studentId) {
    const student = allStudents.find(s => s.id === studentId);
    if (student) {
      setForm(f => ({
        ...f,
        studentId,
        batchId:  student.batchId,
        email:    f.email || student.email,
        name:     f.name  || student.name,
        username: f.username || student.email.split("@")[0],
        // For students: phone becomes password
        password: f.password || student.phone || "",
      }));
    }
  }

  const roleStudents = form.role === "PARENT"
    ? allStudents // parent links to any student
    : allStudents.filter(s => s.status === "Active");

  return (
    <div style={{ padding:"1.5rem", display:"flex", flexDirection:"column", gap:"1.25rem", maxWidth:900, margin:"0 auto" }}>

      {/* Header */}
      <div>
        <h2 style={{ fontWeight:800, fontSize:22, color:T.text }}>👤 Register User</h2>
        <p style={{ color:T.muted, fontSize:13, marginTop:2 }}>
          Create login accounts for staff, students and parents
        </p>
      </div>

      {/* Success banner */}
      {success && (
        <div style={{ background:T.greenLight, border:`1px solid ${T.green}33`,
          borderRadius:12, padding:"14px 18px",
          display:"flex", alignItems:"center", gap:12 }}>
          <span style={{ fontSize:24 }}>✅</span>
          <div>
            <div style={{ fontWeight:700, color:T.green }}>Account created successfully!</div>
            <div style={{ fontSize:13, color:T.green, opacity:.8, marginTop:2 }}>
              {success.name} ({success.role}) — username: <strong>{success.username}</strong>
              {" "}· A welcome email has been sent.
            </div>
          </div>
          <button onClick={()=>setSuccess(null)} style={{ marginLeft:"auto",
            background:"none", border:"none", cursor:"pointer", color:T.green, fontSize:18 }}>✕</button>
        </div>
      )}

      <div style={{ display:"grid", gridTemplateColumns:"1fr 340px", gap:"1.5rem", alignItems:"start" }}>

        {/* Form */}
        <Card style={{ padding:"1.5rem" }}>
          <div style={{ fontWeight:700, fontSize:15, marginBottom:"1.25rem" }}>Account Details</div>

          <form onSubmit={handleSubmit} style={{ display:"flex", flexDirection:"column", gap:14 }}>

            {/* Role selector */}
            <div>
              <label style={S.label}>Role *</label>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
                {ROLES.map(r => (
                  <button type="button" key={r.value} onClick={()=>setForm(f=>({...f,role:r.value,studentId:"",batchId:""}))}
                    style={{
                      padding:"10px 12px", borderRadius:10, cursor:"pointer",
                      border:`2px solid ${form.role===r.value ? T.primary : T.border}`,
                      background: form.role===r.value ? T.primaryLight : "#fff",
                      textAlign:"left", transition:"all .15s",
                    }}>
                    <div style={{ fontWeight:700, fontSize:13, color:form.role===r.value?T.primary:T.text }}>
                      {r.label}
                    </div>
                    <div style={{ fontSize:11, color:T.muted, marginTop:2 }}>{r.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Student selector for STUDENT/PARENT roles */}
            {(form.role==="STUDENT"||form.role==="PARENT") && (
              <div>
                <label style={S.label}>
                  {form.role==="PARENT" ? "Link to Student (Child) *" : "Select Student *"}
                </label>
                <select value={form.studentId}
                  onChange={e=>handleStudentSelect(e.target.value)}
                  style={{ width:"100%", height:40, border:`1.5px solid ${errors.studentId?T.red:T.border}`,
                    borderRadius:9, padding:"0 12px", fontSize:14, color:T.text,
                    background:"#fff", outline:"none" }}>
                  <option value="">— Select student —</option>
                  {roleStudents.map(s => {
                    const batch = batches.find(b=>b.id===s.batchId);
                    return (
                      <option key={s.id} value={s.id}>
                        {s.name} ({batch?.name||"No batch"}) — {s.email}
                      </option>
                    );
                  })}
                </select>
                {errors.studentId && <span style={{ fontSize:11, color:T.red }}>{errors.studentId}</span>}
              </div>
            )}

            {/* Name + Username */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
              <Input label="Full Name *" placeholder="e.g. Vaibhav Patil"
                value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}
                error={errors.name} />
              <Input label="Username *" placeholder="e.g. vaibhav123"
                value={form.username} onChange={e=>setForm(f=>({...f,username:e.target.value.toLowerCase().replace(/\s/g,"")}))}
                error={errors.username} />
            </div>

            {/* Email */}
            <Input label="Email *" type="email" placeholder="email@example.com"
              value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))}
              error={errors.email} />

            {/* Password */}
            <div>
              <label style={S.label}>Password *</label>
              <div style={{ position:"relative" }}>
                <input type={showPass?"text":"password"}
                  value={form.password}
                  onChange={e=>setForm(f=>({...f,password:e.target.value}))}
                  placeholder={form.role==="STUDENT"||form.role==="PARENT"
                    ? "Phone number (auto-filled)" : "Min 6 characters"}
                  style={{ width:"100%", height:40,
                    border:`1.5px solid ${errors.password?T.red:T.border}`,
                    borderRadius:9, padding:"0 40px 0 12px", fontSize:14,
                    color:T.text, background:"#fff", outline:"none", fontFamily:"inherit" }} />
                <button type="button" onClick={()=>setShowPass(p=>!p)} style={{
                  position:"absolute", right:10, top:"50%", transform:"translateY(-50%)",
                  background:"none", border:"none", cursor:"pointer", fontSize:15, color:T.muted,
                }}>{showPass?"🙈":"👁️"}</button>
              </div>
              {errors.password && <span style={{ fontSize:11, color:T.red }}>{errors.password}</span>}
              {(form.role==="STUDENT"||form.role==="PARENT") && (
                <div style={{ fontSize:11, color:T.muted, marginTop:4 }}>
                  💡 For students/parents, phone number is used as password by default
                </div>
              )}
            </div>

            {errors.general && (
              <div style={{ background:T.redLight, color:T.red, padding:"10px 14px",
                borderRadius:8, fontSize:13 }}>⚠️ {errors.general}</div>
            )}

            <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:4 }}>
              <Btn variant="ghost" type="button" onClick={()=>{setForm(EMPTY);setErrors({});setSuccess(null);}}>
                Reset
              </Btn>
              <Btn type="submit" disabled={saving}>
                {saving ? "Creating…" : "✅ Create Account"}
              </Btn>
            </div>
          </form>
        </Card>

        {/* Sidebar info + history */}
        <div style={{ display:"flex", flexDirection:"column", gap:12 }}>

          {/* Role guide */}
          <Card style={{ padding:"1.25rem" }}>
            <div style={{ fontWeight:700, fontSize:14, marginBottom:"1rem" }}>📋 Login Guide</div>
            <div style={{ display:"flex", flexDirection:"column", gap:10, fontSize:12 }}>
              {[
                { role:"Admin/Teacher", method:"Username + Password", icon:"👔" },
                { role:"Student",       method:"Email + Phone number", icon:"🎓" },
                { role:"Parent",        method:"Email + Phone number", icon:"👨‍👩‍👦" },
              ].map(g => (
                <div key={g.role} style={{ padding:"10px 12px", background:T.faint,
                  borderRadius:8, display:"flex", gap:10, alignItems:"center" }}>
                  <span style={{ fontSize:18 }}>{g.icon}</span>
                  <div>
                    <div style={{ fontWeight:600, color:T.text }}>{g.role}</div>
                    <div style={{ color:T.muted, marginTop:2 }}>{g.method}</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Recent accounts */}
          {history.length > 0 && (
            <Card style={{ padding:"1.25rem" }}>
              <div style={{ fontWeight:700, fontSize:14, marginBottom:"1rem" }}>
                🕐 Recently Created
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                {history.slice(0,5).map((h,i) => (
                  <div key={i} style={{ padding:"8px 10px", background:T.faint,
                    borderRadius:8, fontSize:12 }}>
                    <div style={{ fontWeight:600, color:T.text }}>{h.name}</div>
                    <div style={{ color:T.muted, marginTop:2 }}>
                      {h.role} · @{h.username}
                    </div>
                    <div style={{ color:T.muted, fontSize:10, marginTop:2 }}>{h.createdAt}</div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

const S = {
  label: { display:"block", fontSize:12, fontWeight:600, color:"#475569", marginBottom:5 },
};