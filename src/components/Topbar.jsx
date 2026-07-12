import { useState } from "react";
import { useApp } from "../AppContext";
import { T, ROLES } from "../theme";
import { useTranslation } from "react-i18next"; // <-- ADDED
import LanguageSwitcher from "./LanguageSwitcher"; // <-- ADDED

export default function Topbar({ page, setPage, batchName, user }) {
  const { notifications, markAllRead, clearNotifs, setSidebar } = useApp();
  const [showNotifs, setShowNotifs] = useState(false);
  const unread = notifications.filter(n => !n.read).length;
  
  // <-- ADDED: Translation hook
  const { t } = useTranslation(); 

  // ← FIX: Use user.role directly, not from context
  // This ensures Student/Parent see correct badge
  const roleKey = user?.role || "ADMIN";
  const r = ROLES[roleKey] || ROLES.ADMIN;

  const NOTIF_COLORS = { info: T.primaryMid, success: T.green, warning: T.orange, error: T.red };

  // Wrapped breadcrumb titles in t() so they translate automatically
  const breadcrumb =
    page === "dashboard"     ? [t("dashboard", "Dashboard")] :
    page === "batches"       ? [t("batches", "Batches")] :
    page === "students"      ? [t("students", "Students")] :
    page === "batchStudents" ? [t("batches", "Batches"), batchName || t("students", "Students")] :
    page === "attendance"    ? [t("attendance", "Attendance")] :
    page === "fees"          ? [t("fees", "Fee Tracking")] :
    page === "analytics"     ? [t("analytics", "Analytics")] :
    page === "timetable"     ? [t("timetable", "Timetable")] :
    page === "notices"       ? [t("notices", "Notice Board")] :
    page === "aiassistant"   ? [t("aiassistant", "AI Assignment")] :
    [page];

  return (
    <header style={{
      height: 60, background: T.card,
      borderBottom: `1px solid ${T.border}`,
      display: "flex", alignItems: "center",
      justifyContent: "space-between",
      padding: "0 1.5rem",
      position: "sticky", top: 0, zIndex: 30,
      boxShadow: T.shadow, flexShrink: 0,
    }}>
      {/* Left: hamburger + breadcrumb */}
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <button onClick={() => setSidebar(o => !o)} style={{
          width: 36, height: 36, border: "none", background: T.faint,
          borderRadius: 8, cursor: "pointer", fontSize: 16,
          display: "grid", placeItems: "center", color: T.textSub,
        }}>☰</button>

        <nav style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 14 }}>
          {breadcrumb.map((crumb, i) => (
            <span key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              {i > 0 && <span style={{ color: T.muted }}>›</span>}
              <span style={{
                color: i === breadcrumb.length - 1 ? T.text : T.muted,
                fontWeight: i === breadcrumb.length - 1 ? 600 : 400,
                cursor: i < breadcrumb.length - 1 ? "pointer" : "default",
              }}
                onClick={() => i < breadcrumb.length - 1 && setPage?.("batches")}
              >{crumb}</span>
            </span>
          ))}
        </nav>
      </div>

      {/* Right: language switcher + notification bell + user info + role badge */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, position: "relative" }}>

        {/* <-- ADDED: Language Dropdown placed neatly before the bell --> */}
        <LanguageSwitcher />

        {/* Notification bell */}
        <button onClick={() => { setShowNotifs(o => !o); markAllRead(); }} style={{
          width: 38, height: 38, borderRadius: 10,
          border: `1px solid ${T.border}`, background: T.faint,
          cursor: "pointer", position: "relative",
          display: "grid", placeItems: "center", fontSize: 17,
        }}>
          🔔
          {unread > 0 && (
            <span style={{
              position: "absolute", top: 5, right: 5,
              width: 8, height: 8, borderRadius: "50%",
              background: T.red, border: "2px solid #fff",
            }} />
          )}
        </button>

        {/* User name */}
        {user?.name && (
          <div style={{ fontSize: 13, color: T.textSub, fontWeight: 500 }}>
            {user.name}
          </div>
        )}

        {/* Role badge — reads from user.role directly ← FIX */}
        <div style={{
          background: r.bg, color: r.color,
          padding: "5px 12px", borderRadius: 20,
          fontSize: 12, fontWeight: 700,
          border: `1px solid ${r.color}22`,
        }}>
          {r.label}
        </div>

        {/* Notification dropdown */}
        {showNotifs && (
          <>
            <div onClick={() => setShowNotifs(false)}
              style={{ position: "fixed", inset: 0, zIndex: 49 }} />
            <div style={{
              position: "absolute", top: 46, right: 0, width: 320,
              background: T.card, border: `1px solid ${T.border}`,
              borderRadius: 14, boxShadow: T.shadowLg, zIndex: 50,
              overflow: "hidden",
            }}>
              <div style={{
                padding: "12px 16px", borderBottom: `1px solid ${T.border}`,
                display: "flex", justifyContent: "space-between", alignItems: "center",
              }}>
                <span style={{ fontWeight: 700, fontSize: 14 }}>{t("notifications", "Notifications")}</span>
                {notifications.length > 0 && (
                  <button onClick={clearNotifs} style={{
                    fontSize: 11, color: T.red, background: "none",
                    border: "none", cursor: "pointer", fontWeight: 600,
                  }}>{t("clearAll", "Clear all")}</button>
                )}
              </div>
              {notifications.length === 0 ? (
                <div style={{ padding: "2rem", textAlign: "center", color: T.muted, fontSize: 13 }}>
                  <div style={{ fontSize: 28, marginBottom: 8 }}>🔕</div>
                  {t("noNotifs", "No notifications yet")}
                </div>
              ) : (
                <div style={{ maxHeight: 320, overflowY: "auto" }}>
                  {notifications.map(n => (
                    <div key={n.id} style={{
                      padding: "10px 16px", borderBottom: `1px solid ${T.border}`,
                      display: "flex", gap: 10, alignItems: "flex-start",
                      background: n.read ? T.card : T.faint,
                    }}>
                      <span style={{
                        width: 8, height: 8, borderRadius: "50%", flexShrink: 0,
                        marginTop: 5, background: NOTIF_COLORS[n.type] || T.primary,
                      }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, color: T.text }}>{n.msg}</div>
                        <div style={{ fontSize: 11, color: T.muted, marginTop: 3 }}>
                          {n.time.toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </header>
  );
}