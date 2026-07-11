import { T } from "../theme";

export function Card({ children, style, ...p }) {
  return (
    <div style={{
      background: T.card, border:`1px solid ${T.border}`,
      borderRadius:14, boxShadow:T.shadow, ...style
    }} {...p}>
      {children}
    </div>
  );
}

export function StatCard({ label, value, sub, icon, accent, onClick }) {
  return (
    <div onClick={onClick} style={{
      background: T.card, border:`1px solid ${T.border}`,
      borderRadius:14, padding:"1.25rem 1.4rem",
      boxShadow:T.shadow, cursor: onClick ? "pointer" : "default",
      borderLeft:`4px solid ${accent}`,
      transition:"transform .15s, box-shadow .15s",
      display:"flex", alignItems:"center", gap:14,
    }}
      onMouseEnter={e => onClick && (e.currentTarget.style.transform="translateY(-2px)")}
      onMouseLeave={e => onClick && (e.currentTarget.style.transform="translateY(0)")}
    >
      <div style={{ width:46, height:46, borderRadius:12, flexShrink:0,
        background:`${accent}18`, display:"grid", placeItems:"center", fontSize:22 }}>
        {icon}
      </div>
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ fontSize:11, color:T.muted, fontWeight:700,
          letterSpacing:".06em", textTransform:"uppercase", marginBottom:4 }}>{label}</div>
        <div style={{ fontSize:26, fontWeight:800, color:T.text, lineHeight:1 }}>{value}</div>
        {sub && <div style={{ fontSize:12, color:T.muted, marginTop:4 }}>{sub}</div>}
      </div>
    </div>
  );
}

export function Badge({ children, color, bg, style }) {
  return (
    <span style={{
      background: bg || T.primaryLight, color: color || T.primary,
      fontSize:11, padding:"3px 10px", borderRadius:20, fontWeight:700,
      display:"inline-flex", alignItems:"center", ...style
    }}>
      {children}
    </span>
  );
}

export function StatusBadge({ status }) {
  const active = status === "Active";
  return (
    <span style={{
      background: active ? T.greenLight : T.faint,
      color: active ? T.green : T.muted,
      fontSize:12, padding:"4px 10px", borderRadius:20, fontWeight:700,
      display:"inline-flex", alignItems:"center", gap:5,
    }}>
      <span style={{ width:6, height:6, borderRadius:"50%",
        background: active ? T.green : T.muted }} />
      {status}
    </span>
  );
}

export function Btn({ children, variant="primary", onClick, style, disabled, size="md" }) {
  const PAD = size==="sm" ? "5px 12px" : size==="lg" ? "10px 24px" : "7px 16px";
  const FSZ = size==="sm" ? 12 : size==="lg" ? 15 : 13;
  const variants = {
    primary:  { background:`linear-gradient(135deg,${T.primaryDark},${T.primaryMid})`, color:"#fff", border:"none" },
    ghost:    { background:"transparent", color:T.textSub, border:`1.5px solid ${T.border}` },
    danger:   { background:T.redLight, color:T.red, border:"none" },
    success:  { background:T.greenLight, color:T.green, border:"none" },
    warning:  { background:T.orangeLight, color:T.orange, border:"none" },
    purple:   { background:T.purpleLight, color:T.purple, border:"none" },
  };
  return (
    <button onClick={onClick} disabled={disabled} style={{
      ...variants[variant],
      padding:PAD, fontSize:FSZ, fontWeight:600,
      borderRadius:8, cursor: disabled ? "not-allowed" : "pointer",
      opacity: disabled ? .5 : 1,
      display:"inline-flex", alignItems:"center", gap:6,
      whiteSpace:"nowrap", transition:"opacity .15s, transform .1s",
      ...style,
    }}
      onMouseEnter={e => !disabled && (e.currentTarget.style.opacity=".85")}
      onMouseLeave={e => !disabled && (e.currentTarget.style.opacity="1")}
    >
      {children}
    </button>
  );
}

export function Input({ label, error, style, ...props }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
      {label && <label style={{ fontSize:12, fontWeight:600, color:T.textSub }}>{label}</label>}
      <input style={{
        height:40, border:`1.5px solid ${error ? T.red : T.border}`,
        borderRadius:9, padding:"0 12px", fontSize:14,
        color:T.text, background:"#fff", width:"100%",
        transition:"border-color .15s, box-shadow .15s",
        outline:"none", ...style,
      }} {...props}
        onFocus={e => e.target.style.borderColor = T.primaryMid}
        onBlur={e => e.target.style.borderColor = error ? T.red : T.border}
      />
      {error && <span style={{ fontSize:11, color:T.red }}>{error}</span>}
    </div>
  );
}

export function Select({ label, children, style, ...props }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
      {label && <label style={{ fontSize:12, fontWeight:600, color:T.textSub }}>{label}</label>}
      <select style={{
        height:40, border:`1.5px solid ${T.border}`, borderRadius:9,
        padding:"0 12px", fontSize:14, color:T.text, background:"#fff",
        cursor:"pointer", outline:"none", width:"100%", ...style,
      }} {...props}
        onFocus={e => e.target.style.borderColor = T.primaryMid}
        onBlur={e => e.target.style.borderColor = T.border}
      >
        {children}
      </select>
    </div>
  );
}

export function Modal({ open, onClose, title, children, width=480 }) {
  if (!open) return null;
  return (
    <>
      <div onClick={onClose} style={{
        position:"fixed", inset:0, background:"rgba(15,23,42,.55)",
        zIndex:100, backdropFilter:"blur(2px)",
      }} />
      <div style={{
        position:"fixed", top:"50%", left:"50%",
        transform:"translate(-50%,-50%)",
        width:`min(${width}px, 95vw)`,
        background:T.card, borderRadius:18,
        boxShadow:"0 20px 60px rgba(0,0,0,.2)",
        zIndex:101, overflow:"hidden",
        animation:"modalIn .2s ease",
      }}>
        <div style={{ padding:"1.25rem 1.5rem", borderBottom:`1px solid ${T.border}`,
          display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <span style={{ fontWeight:700, fontSize:16, color:T.text }}>{title}</span>
          <button onClick={onClose} style={{ width:28, height:28, borderRadius:7,
            border:"none", background:T.faint, cursor:"pointer", fontSize:14,
            display:"grid", placeItems:"center", color:T.muted }}>✕</button>
        </div>
        <div style={{ padding:"1.5rem" }}>{children}</div>
      </div>
      <style>{`@keyframes modalIn{from{opacity:0;transform:translate(-50%,-48%)}to{opacity:1;transform:translate(-50%,-50%)}}`}</style>
    </>
  );
}

export function EmptyState({ icon, title, sub, action }) {
  return (
    <div style={{ padding:"4rem 2rem", textAlign:"center", color:T.muted }}>
      <div style={{ fontSize:40, marginBottom:12 }}>{icon}</div>
      <div style={{ fontWeight:700, fontSize:16, color:T.text, marginBottom:6 }}>{title}</div>
      {sub && <div style={{ fontSize:13, marginBottom: action ? 16 : 0 }}>{sub}</div>}
      {action}
    </div>
  );
}

export function Spinner() {
  return (
    <div style={{ padding:"3rem", display:"grid", placeItems:"center" }}>
      <div style={{
        width:32, height:32, borderRadius:"50%",
        border:`3px solid ${T.primaryLight}`,
        borderTopColor:T.primaryMid,
        animation:"spin .7s linear infinite",
      }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}