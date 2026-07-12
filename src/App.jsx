import { useState, useEffect, useCallback } from "react";
import { AppProvider, useApp } from "./AppContext";
import { HelmetProvider } from "react-helmet-async"; // <-- Added for SEO tags
import { api } from "./api";
import { T } from "./theme";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import ToastStack from "./components/ToastStack";
import AIChatbot from "./components/AIChatbot";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import BatchesPage from "./pages/Batches";
import StudentsPage from "./pages/Students";
import BatchStudentsPage from "./pages/BatchStudents";
import AttendancePage from "./pages/Attendance";
import FeesPage from "./pages/Fees";
import AnalyticsPage from "./pages/Analytics";
import AssignmentHelper from "./pages/AssignmentHelper";
import TimetablePage from "./pages/Timetable";
import NoticeBoardPage from "./pages/NoticeBoard";
import StudentPortal from "./pages/StudentPortal";
import ParentPortal from "./pages/ParentPortal";

import CourseLanding from "./pages/CourseLanding";

// ── Floating chatbot button + widget ────────────────────────────────
function FloatingChat({ user, batches, allStudents }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(o => !o)}
        title="Ask EduBot"
        style={{
          position: "fixed", bottom: 24, right: 24, zIndex: 997,
          width: 56, height: 56, borderRadius: "50%", border: "none",
          background: `linear-gradient(135deg,${T.primaryDark},${T.primaryMid})`,
          color: "#fff", fontSize: 24, cursor: "pointer",
          boxShadow: "0 4px 20px rgba(30,64,175,.4)",
          display: "grid", placeItems: "center",
          transition: "transform .2s, box-shadow .2s",
        }}
        onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.1)"; }}
        onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; }}
      >
        {open ? "✕" : "🤖"}
      </button>
      <AIChatbot
        user={user} batches={batches}
        allStudents={allStudents}
        open={open} onClose={() => setOpen(false)}
      />
    </>
  );
}

// ── Admin / Teacher full layout ──────────────────────────────────────
function AdminLayout({ user, onLogout }) {
  const [page,          setPage]  = useState("dashboard");
  const [batches,       setBatch] = useState([]);
  const [allStudents,   setAll]   = useState([]);
  const [loadingB,      setLB]    = useState(true);
  const [loadingS,      setLS]    = useState(true);
  const [connected,     setConn]  = useState(null);
  const [selectedBatch, setSB]    = useState(null);
  const [batchStudents, setBS]    = useState([]);
  const [loadingBS,     setLBS]   = useState(false);
  const [batchFilter,   setBF]    = useState(null);

  const fetchBatches = useCallback(async () => {
    setLB(true);
    try {
      const data = await api.getBatches();
      setBatch(Array.isArray(data) ? data : []);
      setConn(true);
    } catch { setConn(false); setBatch([]); }
    finally { setLB(false); }
  }, []);

  const fetchAll = useCallback(async (bl) => {
    if (!bl?.length) { setAll([]); setLS(false); return; }
    setLS(true);
    try {
      const res = await Promise.all(bl.map(b => api.getStudentsByBatch(b.id)));
      setAll(res.flat().filter(Boolean));
    } catch { setAll([]); }
    finally { setLS(false); }
  }, []);

  const fetchBS = useCallback(async (batchId) => {
    if (!batchId) return;
    setLBS(true);
    try {
      const d = await api.getStudentsByBatch(batchId);
      setBS(Array.isArray(d) ? d : []);
    } catch { setBS([]); }
    finally { setLBS(false); }
  }, []);

  useEffect(() => { fetchBatches(); }, []);
  useEffect(() => { if (batches.length) fetchAll(batches); }, [batches]);
  useEffect(() => { if (selectedBatch) fetchBS(selectedBatch.id); }, [selectedBatch]);

  const Banner = connected === false ? (
    <div style={{
      background: T.redLight, color: T.red, padding: "10px 1.5rem",
      fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", gap: 10,
      borderBottom: `1px solid ${T.red}33`,
    }}>
      ⚠️ Cannot connect to Spring Boot at <code style={{ background: "rgba(0,0,0,.08)", padding: "2px 6px", borderRadius: 4 }}>localhost:8080</code>
      <button onClick={fetchBatches} style={{ marginLeft: "auto", background: T.red, color: "#fff", border: "none", borderRadius: 6, padding: "4px 14px", fontSize: 12, cursor: "pointer", fontWeight: 600 }}>↻ Retry</button>
    </div>
  ) : null;

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: T.bg }}>
      <FloatingChat user={user} batches={batches} allStudents={allStudents} />
      <Sidebar page={page} setPage={setPage} user={user} onLogout={onLogout} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, overflow: "hidden" }}>
        <Topbar page={page} setPage={setPage} batchName={selectedBatch?.name} user={user} />
        {Banner}
        <main style={{ flex: 1, overflowY: "auto" }}>
          {page === "dashboard"     && <Dashboard batches={batches} allStudents={allStudents} loading={loadingB||loadingS} setPage={setPage} setBatchFilter={id=>{setBF(id);setPage("students");}} />}
          {page === "batches"       && <BatchesPage batches={batches} loading={loadingB} onRefresh={fetchBatches} setPage={setPage} setSelectedBatch={b=>{setSB(b);fetchBS(b.id);}} api={api} />}
          {page === "students"      && <StudentsPage batches={batches} allStudents={allStudents} loading={loadingS} onRefresh={()=>fetchAll(batches)} batchFilter={batchFilter} api={api} />}
          {page === "batchStudents" && <BatchStudentsPage batch={selectedBatch} students={batchStudents} loading={loadingBS} onRefresh={()=>fetchBS(selectedBatch?.id)} setPage={setPage} api={api} />}
          {page === "attendance"    && <AttendancePage batches={batches} api={api} />}
          {page === "fees"          && <FeesPage batches={batches} allStudents={allStudents} api={api} />}
          {page === "analytics"     && <AnalyticsPage batches={batches} allStudents={allStudents} loading={loadingB||loadingS} />}
          {page === "timetable"     && <TimetablePage batches={batches} />}
          {page === "notices"       && <NoticeBoardPage batches={batches} userRole={user.role} />}
          {page === "aiassistant"   && <AssignmentHelper batches={batches} />}
        </main>
        <footer style={{ padding: "10px 1.5rem", borderTop: `1px solid ${T.border}`, fontSize: 11, color: T.muted, display: "flex", justifyContent: "space-between", background: T.card, flexShrink: 0 }}>
          <span>EduTrack · MarvellousPortal · <strong>{user.name}</strong> <span style={{ background: T.primaryLight, color: T.primary, fontSize: 10, padding: "1px 7px", borderRadius: 20, fontWeight: 700, marginLeft: 4 }}>{user.role}</span></span>
          <span>React + Spring Boot + MongoDB 🚀</span>
        </footer>
      </div>
    </div>
  );
}

// ── Root inner — decides which portal to show ────────────────────────
function Inner() {
  const { setRole } = useApp();

  // <-- New State to toggle between the SEO Landing Page and the Login Page -->
  const [showLogin, setShowLogin] = useState(false);

  // ── Load user from session on mount ─────────────────────────────
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("edutrack_user");
      if (saved) {
        const parsed = JSON.parse(saved);
        setUser(parsed);
        setRole(parsed.role);
      }
    } catch {}
    setReady(true);
  }, []);

  function handleLogin(u) {
    setUser(u);
    setRole(u.role);
    sessionStorage.setItem("edutrack_user", JSON.stringify(u));
  }

  function handleLogout() {
    setUser(null);
    setRole("ADMIN");
    sessionStorage.removeItem("edutrack_user");
    setShowLogin(false); // <-- Reset back to the landing page upon logging out
  }

  if (!ready) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: T.bg }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>🎓</div>
          <div style={{ color: T.muted, fontSize: 14 }}>Loading EduTrack…</div>
        </div>
      </div>
    );
  }

  // <-- New Routing Logic for Unauthenticated Users -->
  if (!user) {
    if (showLogin) {
      return (
        <div style={{ position: "relative" }}>
          <button 
            onClick={() => setShowLogin(false)}
            style={{
              position: "absolute", top: 24, left: 24, zIndex: 100,
              background: "rgba(255,255,255,0.9)", border: "none", padding: "8px 16px",
              borderRadius: "12px", fontWeight: 700, cursor: "pointer",
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)", color: T.primaryDark
            }}
          >
            ← Back to Home
          </button>
          <Login onLogin={handleLogin} />
        </div>
      );
    }
    return <CourseLanding onLoginClick={() => setShowLogin(true)} />;
  }

  // Student portal
  if (user.role === "STUDENT") {
    return (
      <>
        <ToastStack />
        <StudentPortal user={user} onLogout={handleLogout} />
        <FloatingChat user={user} batches={[]} allStudents={[]} />
      </>
    );
  }

  // Parent portal
  if (user.role === "PARENT") {
    return (
      <>
        <ToastStack />
        <ParentPortal user={user} onLogout={handleLogout} />
        <FloatingChat user={user} batches={[]} allStudents={[]} />
      </>
    );
  }

  // Admin / Teacher
  return (
    <>
      <ToastStack />
      <AdminLayout user={user} onLogout={handleLogout} />
    </>
  );
}

// ── Root export ──────────────────────────────────────────────────────
export default function App() {
  return (
    <HelmetProvider>
      <AppProvider>
        <style>{`
          *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
          body { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; color: ${T.text}; background: ${T.bg}; }
          ::-webkit-scrollbar { width: 5px; height: 5px; }
          ::-webkit-scrollbar-track { background: transparent; }
          ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 99px; }
          button, input, select, textarea { font-family: inherit; }
        `}</style>
        <Inner />
      </AppProvider>
    </HelmetProvider>
  );
}