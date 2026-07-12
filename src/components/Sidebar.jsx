import { useApp } from "../AppContext";
import { T, ROLES } from "../theme";
import { useTranslation } from "react-i18next"; // 1. Import this!

const NAV = [
  { key:"dashboard",   icon:"⊞",  label:"Dashboard",        group:"main"    },
  { key:"batches",     icon:"🎓",  label:"Batches",          group:"main"    },
  { key:"students",    icon:"👥",  label:"Students",         group:"main"    },
  { key:"attendance",  icon:"✅",  label:"Attendance",       group:"academic"},
  { key:"fees",        icon:"💰",  label:"Fee Tracking",     group:"academic"},
  { key:"timetable",   icon:"🗓️",  label:"Timetable",        group:"academic"},
  { key:"notices",     icon:"📢",  label:"Notice Board",     group:"academic"},
  { key:"analytics",   icon:"📊",  label:"Analytics",        group:"insights"},
  { key:"aiassistant", icon:"🤖",  label:"AI Assignment",    group:"insights"},
];

const GROUP_LABELS = {
  main:     null,
  academic: "Academic",
  insights: "Insights & AI",
};

export default function Sidebar({ page, setPage, user, onLogout }) {
  const { role, setRole, sidebarOpen, setSidebar } = useApp();
  const r = ROLES[role] || ROLES.ADMIN;
  
  // Initialize the translation hook
  const { t } = useTranslation();

  // Group nav items
  const groups = ["main", "academic", "insights"];

  return (
    <aside style={{
      width: sidebarOpen ? 240 : 64,
      minHeight: "100vh",
      background: T.sidebar,
      display: "flex",
      flexDirection: "column",
      transition: "width .25s cubic-bezier(.4,0,.2,1)",
      position: "sticky",
      top: 0,
      flexShrink: 0,
      zIndex: 40,
      overflow: "hidden",
    }}>

      {/* ── Logo ── */}
      <div style={{
        padding: sidebarOpen ? "1.25rem 1.25rem .875rem" : "1.25rem .875rem .875rem",
        borderBottom: "1px solid rgba(255,255,255,.06)",
        flexShrink: 0,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10, flexShrink: 0,
            background: `linear-gradient(135deg,${T.primaryMid},${T.accent})`,
            display: "grid", placeItems: "center", fontSize: 18,
            boxShadow: `0 4px 12px ${T.primaryMid}66`,
          }}>🎓</div>
          {sidebarOpen && (
            <div>
              <div style={{ color: "#fff", fontWeight: 800, fontSize: 16, lineHeight: 1 }}>EduTrack</div>
              <div style={{ color: "rgba(255,255,255,.3)", fontSize: 10, marginTop: 2 }}>MarvellousPortal</div>
            </div>
          )}
        </div>
      </div>

      {/* ── User info ── */}
      {sidebarOpen && user && (
        <div style={{
          padding: ".875rem 1.25rem",
          borderBottom: "1px solid rgba(255,255,255,.06)",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 34, height: 34, borderRadius: 9, flexShrink: 0,
              background: `linear-gradient(135deg,${r.color},${T.accent})`,
              display: "grid", placeItems: "center",
              color: "#fff", fontWeight: 800, fontSize: 15,
            }}>
              {user.name?.[0]?.toUpperCase()}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{
                color: "#fff", fontWeight: 600, fontSize: 13,
                whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
              }}>{user.name}</div>
              <div style={{
                display: "inline-flex", alignItems: "center", gap: 4,
                background: `${r.color}33`, color: r.color,
                fontSize: 10, padding: "1px 7px", borderRadius: 10, marginTop: 2,
                fontWeight: 700,
              }}>{t(r.label.toLowerCase(), r.label)}</div>
            </div>
          </div>
        </div>
      )}

      {/* ── Role switcher ── */}
      {sidebarOpen && (
        <div style={{
          padding: ".625rem 1.25rem",
          borderBottom: "1px solid rgba(255,255,255,.06)",
        }}>
          <div style={{
            fontSize: 9, color: "rgba(255,255,255,.25)", fontWeight: 700,
            letterSpacing: ".12em", textTransform: "uppercase", marginBottom: 6,
          }}>{t("switchRole", "Switch Role (Demo)")}</div>
          <div style={{ display: "flex", gap: 5 }}>
            {Object.entries(ROLES).map(([k, v]) => (
              <button key={k} onClick={() => setRole(k)} style={{
                flex: 1, padding: "4px 0", border: "none", borderRadius: 6,
                cursor: "pointer", fontSize: 11, fontWeight: 700,
                background: role === k ? v.color : "rgba(255,255,255,.06)",
                color: role === k ? "#fff" : "rgba(255,255,255,.35)",
                transition: "all .15s",
              }}>{t(v.label.toLowerCase(), v.label)}</button>
            ))}
          </div>
        </div>
      )}

      {/* ── Nav ── */}
      <nav style={{ flex: 1, padding: ".5rem 0", overflowY: "auto" }}>
        {groups.map(group => {
          const items = NAV.filter(n => n.group === group);
          const label = GROUP_LABELS[group];
          return (
            <div key={group}>
              {label && sidebarOpen && (
                <div style={{
                  padding: "10px 1.25rem 4px",
                  fontSize: 9, color: "rgba(255,255,255,.25)",
                  fontWeight: 700, letterSpacing: ".12em",
                  textTransform: "uppercase",
                }}>{t(label.toLowerCase(), label)}</div>
              )}
              {!sidebarOpen && group !== "main" && (
                <div style={{ height: 1, background: "rgba(255,255,255,.06)", margin: "6px 12px" }} />
              )}
              {items.map(item => {
                const active = page === item.key;
                return (
                  <button
                    key={item.key}
                    onClick={() => setPage(item.key)}
                    title={!sidebarOpen ? t(item.key, item.label) : ""}
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      gap: 11,
                      padding: sidebarOpen ? "9px 1.25rem" : "9px 0",
                      justifyContent: sidebarOpen ? "flex-start" : "center",
                      border: "none",
                      cursor: "pointer",
                      background: active ? "rgba(59,130,246,.15)" : "transparent",
                      borderRight: active ? `3px solid ${T.primaryMid}` : "3px solid transparent",
                      color: active ? "#fff" : "rgba(255,255,255,.45)",
                      fontSize: 13,
                      fontWeight: active ? 600 : 400,
                      transition: "all .15s",
                      textAlign: "left",
                    }}
                    onMouseEnter={e => {
                      if (!active) e.currentTarget.style.background = "rgba(255,255,255,.06)";
                      if (!active) e.currentTarget.style.color = "rgba(255,255,255,.75)";
                    }}
                    onMouseLeave={e => {
                      if (!active) e.currentTarget.style.background = "transparent";
                      if (!active) e.currentTarget.style.color = "rgba(255,255,255,.45)";
                    }}
                  >
                    <span style={{ fontSize: 16, flexShrink: 0, lineHeight: 1 }}>{item.icon}</span>
                    {sidebarOpen && (
                      <>
                        <span style={{ flex: 1 }}>{t(item.key, item.label)}</span>
                        {active && (
                          <span style={{
                            width: 6, height: 6, borderRadius: "50%",
                            background: T.primaryMid, flexShrink: 0,
                          }} />
                        )}
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* ── Bottom ── */}
      <div style={{
        padding: ".75rem",
        borderTop: "1px solid rgba(255,255,255,.06)",
        display: "flex",
        flexDirection: "column",
        gap: 6,
        flexShrink: 0,
      }}>
        {/* Logout */}
        <button onClick={onLogout} title={!sidebarOpen ? t("logout", "Logout") : ""} style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: sidebarOpen ? "flex-start" : "center",
          gap: 8,
          border: "none",
          background: "rgba(220,38,38,.1)",
          color: "#f87171",
          borderRadius: 8,
          padding: "8px 10px",
          cursor: "pointer",
          fontSize: 13,
          fontWeight: 600,
          transition: "background .15s",
        }}
          onMouseEnter={e => e.currentTarget.style.background = "rgba(220,38,38,.2)"}
          onMouseLeave={e => e.currentTarget.style.background = "rgba(220,38,38,.1)"}
        >
          <span>🚪</span>
          {sidebarOpen && <span>{t("logout", "Logout")}</span>}
        </button>

        {/* Collapse toggle */}
        <button onClick={() => setSidebar(o => !o)} style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: sidebarOpen ? "space-between" : "center",
          gap: 8,
          border: "none",
          background: "rgba(255,255,255,.05)",
          color: "rgba(255,255,255,.35)",
          borderRadius: 8,
          padding: "7px 10px",
          cursor: "pointer",
          fontSize: 12,
          transition: "background .15s",
        }}
          onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,.1)"}
          onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,.05)"}
        >
          {sidebarOpen && <span>{t("collapseSidebar", "Collapse sidebar")}</span>}
          <span style={{
            transition: "transform .25s",
            transform: sidebarOpen ? "rotate(180deg)" : "rotate(0deg)",
            fontSize: 14, lineHeight: 1,
          }}>⟩</span>
        </button>
      </div>
    </aside>
  );
}