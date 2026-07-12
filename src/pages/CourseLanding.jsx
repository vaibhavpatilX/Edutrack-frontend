import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { T } from "../theme";

const POPULAR_COURSES = [
  {
    id: 1,
    title: "Java Full-Stack Masterclass",
    desc: "Master Java, Spring Boot, React, and MongoDB. Build enterprise-grade apps.",
    price: "₹15,000",
    rating: 4.9,
    students: "1,240+",
    color: "#3B82F6",
    bg: "#EFF6FF"
  },
  {
    id: 2,
    title: "Advanced Data Structures",
    desc: "Crack top tech interviews with deep algorithmic problem-solving techniques.",
    price: "₹8,500",
    rating: 4.8,
    students: "850+",
    color: "#8B5CF6",
    bg: "#F5F3FF"
  },
  {
    id: 3,
    title: "Frontend Engineering UI/UX",
    desc: "Learn advanced React, state management, and modern CSS architecture.",
    price: "₹10,000",
    rating: 4.9,
    students: "2,100+",
    color: "#F43F5E",
    bg: "#FFF1F2"
  }
];

export default function CourseLanding({ onLoginClick }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Google Rich Snippet Structured Data
  const schemaData = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    "name": "MarvellousPortal EduTrack",
    "description": "Premium tech education and bootcamp platform.",
    "url": "http://localhost:5173",
    "offers": POPULAR_COURSES.map(c => ({
      "@type": "Course",
      "name": c.title,
      "description": c.desc
    }))
  };

  return (
    <div style={{ fontFamily: "'Segoe UI', system-ui, sans-serif", background: "#F8FAFC", minHeight: "100vh" }}>
      
      {/* On-Page SEO Injection */}
      <Helmet>
        <title>EduTrack | Premium Tech Bootcamps & Courses</title>
        <meta name="description" content="Accelerate your tech career with MarvellousPortal's industry-leading courses in Java, React, and Full-Stack Development." />
        <script type="application/ld+json">{JSON.stringify(schemaData)}</script>
      </Helmet>

      {/* Sticky Top Navbar */}
      <nav style={{
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
        background: scrolled ? "rgba(255, 255, 255, 0.9)" : "transparent",
        backdropFilter: scrolled ? "blur(12px)" : "none",
        borderBottom: scrolled ? "1px solid rgba(0,0,0,0.05)" : "1px solid transparent",
        transition: "all 0.3s ease",
        padding: "1rem 5%", display: "flex", justifyContent: "space-between", alignItems: "center"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, cursor: "pointer" }}>
          <div style={{
            width: 40, height: 40, borderRadius: 12, background: `linear-gradient(135deg, ${T.primaryDark}, ${T.primaryMid})`,
            display: "grid", placeItems: "center", fontSize: 20, boxShadow: "0 8px 16px rgba(30,64,175,0.2)"
          }}>🎓</div>
          <span style={{ fontSize: 20, fontWeight: 800, color: scrolled ? T.text : T.primaryDark }}>EduTrack</span>
        </div>
        
        <button onClick={onLoginClick} style={{
          background: scrolled ? T.primaryDark : "#fff",
          color: scrolled ? "#fff" : T.primaryDark,
          border: "none", padding: "10px 24px", borderRadius: 12,
          fontWeight: 700, fontSize: 14, cursor: "pointer",
          boxShadow: scrolled ? "0 4px 12px rgba(30,64,175,0.2)" : "0 4px 12px rgba(0,0,0,0.05)",
          transition: "transform 0.2s"
        }} onMouseEnter={e => e.currentTarget.style.transform = "scale(1.05)"} onMouseLeave={e => e.currentTarget.style.transform = "scale(1)"}>
          Portal Login →
        </button>
      </nav>

      {/* Hero Section */}
      <section style={{
        padding: "12rem 5% 8rem", textAlign: "center", position: "relative", overflow: "hidden",
        background: `linear-gradient(180deg, #EFF6FF 0%, #F8FAFC 100%)`
      }}>
        {/* Decorative Blur Orbs */}
        <div style={{ position: "absolute", top: -100, left: -100, width: 400, height: 400, background: "#3B82F6", filter: "blur(120px)", opacity: 0.15, borderRadius: "50%" }} />
        <div style={{ position: "absolute", top: "20%", right: -150, width: 500, height: 500, background: "#8B5CF6", filter: "blur(150px)", opacity: 0.1, borderRadius: "50%" }} />

        <div style={{ position: "relative", zIndex: 10, maxWidth: 800, margin: "0 auto" }}>
          <div style={{ display: "inline-block", padding: "6px 16px", background: "#fff", border: `1px solid ${T.border}`, borderRadius: 20, fontSize: 13, fontWeight: 700, color: T.primaryMid, marginBottom: "2rem", boxShadow: "0 4px 12px rgba(0,0,0,0.03)" }}>
            🚀 New Batches Starting March 2026
          </div>
          <h1 style={{ fontSize: "4.5rem", fontWeight: 900, color: "#0F172A", lineHeight: 1.1, marginBottom: "1.5rem", letterSpacing: "-0.02em" }}>
            Accelerate your <span style={{ background: `linear-gradient(135deg, ${T.primaryDark}, ${T.primaryMid})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>tech career.</span>
          </h1>
          <p style={{ fontSize: "1.25rem", color: "#475569", lineHeight: 1.6, marginBottom: "3rem", maxWidth: 600, margin: "0 auto 3rem" }}>
            Join industry-leading programs designed by experts. Master the modern stack, build real-world projects, and get hired.
          </p>
          <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
            <button style={{
              background: `linear-gradient(135deg, ${T.primaryDark}, ${T.primaryMid})`, color: "#fff", border: "none", padding: "16px 36px", borderRadius: 14, fontSize: 16, fontWeight: 700, cursor: "pointer", boxShadow: "0 10px 25px rgba(30,64,175,0.3)", transition: "transform 0.2s"
            }} onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"} onMouseLeave={e => e.currentTarget.style.transform = "translateY(0)"}>
              Explore Courses
            </button>
          </div>
        </div>
      </section>

      {/* Course Grid Section */}
      <section style={{ padding: "4rem 5% 8rem", maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "4rem" }}>
          <h2 style={{ fontSize: "2.5rem", fontWeight: 800, color: "#0F172A", marginBottom: "1rem" }}>Trending Programs</h2>
          <p style={{ color: "#64748B", fontSize: "1.1rem" }}>Highly rated courses structured for industry demands.</p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "2rem" }}>
          {POPULAR_COURSES.map(course => (
            <div key={course.id} style={{
              background: "#fff", borderRadius: 24, padding: "2rem", border: `1px solid ${T.border}`,
              boxShadow: "0 12px 32px rgba(0,0,0,0.03)", transition: "all 0.3s ease", cursor: "pointer",
              position: "relative", overflow: "hidden"
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = "translateY(-8px)";
              e.currentTarget.style.boxShadow = "0 24px 48px rgba(0,0,0,0.08)";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 12px 32px rgba(0,0,0,0.03)";
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1.5rem" }}>
                <div style={{ width: 50, height: 50, borderRadius: 14, background: course.bg, color: course.color, display: "grid", placeItems: "center", fontSize: 24 }}>
                  {course.id === 1 ? "☕" : course.id === 2 ? "🧠" : "⚛️"}
                </div>
                <div style={{ background: "#FEF3C7", color: "#D97706", padding: "4px 10px", borderRadius: 12, fontSize: 12, fontWeight: 700 }}>
                  ⭐ {course.rating}
                </div>
              </div>
              <h3 style={{ fontSize: "1.35rem", fontWeight: 800, color: "#0F172A", marginBottom: "0.75rem" }}>{course.title}</h3>
              <p style={{ color: "#64748B", fontSize: "0.95rem", lineHeight: 1.6, marginBottom: "2rem" }}>
                {course.desc}
              </p>
              <div style={{ borderTop: `1px solid ${T.border}`, paddingTop: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "1.25rem", fontWeight: 800, color: T.primaryDark }}>{course.price}</span>
                <span style={{ color: "#94A3B8", fontSize: "0.85rem", fontWeight: 600 }}>{course.students} Enrolled</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: "#0F172A", padding: "4rem 5%", color: "#94A3B8", textAlign: "center" }}>
        <h2 style={{ color: "#fff", fontSize: "1.5rem", fontWeight: 800, marginBottom: "1rem" }}>🎓 EduTrack</h2>
        <p style={{ marginBottom: "2rem" }}>The MarvellousPortal ecosystem for next-generation learners.</p>
        <div style={{ borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: "2rem", fontSize: "0.85rem" }}>
          © 2026 EduTrack Systems. All rights reserved.
        </div>
      </footer>
    </div>
  );
}