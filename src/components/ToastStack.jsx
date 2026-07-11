import { useApp } from "../AppContext";
import { T } from "../theme";

const ICONS = { success: "✓", error: "✕", info: "ℹ", warning: "⚠" };
const COLORS = {
  success: T.green,  error: T.red,
  info:    T.primary, warning: T.orange,
};

export default function ToastStack() {
  const { toasts } = useApp();
  return (
    <div style={{ position:"fixed", top:20, right:20, zIndex:9999, display:"flex", flexDirection:"column", gap:8 }}>
      {toasts.map(t => (
        <div key={t.id} style={{
          background: COLORS[t.type] || T.primary,
          color:"#fff", padding:"12px 18px", borderRadius:10,
          fontWeight:600, fontSize:14,
          boxShadow:"0 8px 24px rgba(0,0,0,.18)",
          display:"flex", alignItems:"center", gap:10,
          animation:"slideInRight .25s ease",
          minWidth:220, maxWidth:340,
        }}>
          <span style={{ width:22, height:22, borderRadius:"50%", background:"rgba(255,255,255,.25)",
            display:"grid", placeItems:"center", fontSize:12, flexShrink:0 }}>
            {ICONS[t.type]}
          </span>
          {t.msg}
        </div>
      ))}
      <style>{`
        @keyframes slideInRight {
          from { opacity:0; transform:translateX(20px); }
          to   { opacity:1; transform:translateX(0); }
        }
      `}</style>
    </div>
  );
}