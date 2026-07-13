import React from 'react';

export default function CourseLanding({ onLoginClick }) {
  const COURSES = [
    {
      icon: "☕",
      badge: "Most Popular",
      title: "Java Full-Stack Masterclass",
      desc: "Master Java, Spring Boot, React, and MongoDB. Build enterprise-grade applications from scratch.",
      price: "₹15,000",
      enrolled: "1,240+ Enrolled",
      color: "#3b82f6" // Blue
    },
    {
      icon: "🧠",
      badge: "Interview Prep",
      title: "Advanced Data Structures",
      desc: "Crack top tech interviews with deep algorithmic problem-solving and optimization techniques.",
      price: "₹8,500",
      enrolled: "850+ Enrolled",
      color: "#8b5cf6" // Purple
    },
    {
      icon: "⚛️",
      badge: "Trending",
      title: "Frontend Engineering UI/UX",
      desc: "Learn advanced React, state management, and modern CSS architecture for scalable apps.",
      price: "₹10,000",
      enrolled: "2,100+ Enrolled",
      color: "#ec4899" // Pink
    }
  ];

  return (
    <div style={{ 
      fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif", 
      color: "#f8fafc", 
      backgroundColor: "#020617", // Deep midnight blue/black
      minHeight: "100vh",
      overflowX: "hidden",
      position: "relative"
    }}>
      {/* ── GLOBAL STYLES & ANIMATIONS ── */}
      <style>{`
        @keyframes float {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
          100% { transform: translateY(0px); }
        }
        @keyframes pulse-glow {
          0% { opacity: 0.4; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.05); }
          100% { opacity: 0.4; transform: scale(1); }
        }
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .glass-nav {
          background: rgba(2, 6, 23, 0.6);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }
        
        .glass-card {
          background: rgba(30, 41, 59, 0.4);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 24px;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
        }
        
        .glass-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0; height: 1px;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
          opacity: 0;
          transition: opacity 0.4s ease;
        }
        
        .glass-card:hover {
          transform: translateY(-8px);
          border-color: rgba(255, 255, 255, 0.15);
          box-shadow: 0 20px 40px -10px rgba(0, 0, 0, 0.5), 0 0 20px -5px rgba(99, 102, 241, 0.2);
        }
        
        .glass-card:hover::before {
          opacity: 1;
        }

        .gradient-text {
          background: linear-gradient(135deg, #818cf8 0%, #c084fc 50%, #f472b6 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .primary-btn {
          background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
          color: white;
          border: 1px solid rgba(255,255,255,0.1);
          padding: 14px 32px;
          border-radius: 99px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
          box-shadow: 0 0 20px rgba(79, 70, 229, 0.4);
        }
        
        .primary-btn:hover {
          transform: scale(1.02) translateY(-2px);
          box-shadow: 0 0 30px rgba(124, 58, 237, 0.6);
        }

        .secondary-btn {
          background: rgba(255, 255, 255, 0.05);
          color: #f8fafc;
          border: 1px solid rgba(255, 255, 255, 0.1);
          padding: 10px 24px;
          border-radius: 99px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          backdrop-filter: blur(10px);
        }

        .secondary-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          border-color: rgba(255, 255, 255, 0.2);
        }

        .floating-badge {
          animation: float 6s ease-in-out infinite;
        }
      `}</style>

      {/* ── AMBIENT BACKGROUND GLOWS ── */}
      <div style={{ position: "fixed", top: "-10%", left: "-10%", width: "50vw", height: "50vw", background: "radial-gradient(circle, rgba(79,70,229,0.15) 0%, rgba(0,0,0,0) 70%)", filter: "blur(60px)", pointerEvents: "none", zIndex: 0, animation: "pulse-glow 10s ease-in-out infinite alternate" }} />
      <div style={{ position: "fixed", bottom: "-10%", right: "-10%", width: "60vw", height: "60vw", background: "radial-gradient(circle, rgba(147,51,234,0.1) 0%, rgba(0,0,0,0) 70%)", filter: "blur(60px)", pointerEvents: "none", zIndex: 0, animation: "pulse-glow 12s ease-in-out infinite alternate-reverse" }} />

      {/* ── NAVBAR ── */}
      <nav className="glass-nav" style={{ 
        position: "fixed", top: 0, width: "100%", zIndex: 100,
        padding: "1rem 2rem", display: "flex", alignItems: "center", justifyContent: "space-between" 
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ 
            width: 40, height: 40, borderRadius: 12, 
            background: "linear-gradient(135deg, #4f46e5, #9333ea)", 
            display: "grid", placeItems: "center", fontSize: 20,
            boxShadow: "0 0 15px rgba(79, 70, 229, 0.5)"
          }}>🎓</div>
          <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: "-0.5px" }}>EduTrack<span style={{ color: "#818cf8" }}>.</span></div>
        </div>
        <div>
          <button className="secondary-btn" onClick={onLoginClick}>
            Access Portal &rarr;
          </button>
        </div>
      </nav>

      {/* ── HERO SECTION ── */}
      <section style={{ 
        position: "relative",
        padding: "14rem 2rem 10rem", 
        textAlign: "center", 
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        zIndex: 1
      }}>
        <div style={{ animation: "slide-up 0.8s cubic-bezier(0.16, 1, 0.3, 1)" }}>
          {/* Badge */}
          <div className="floating-badge" style={{ 
            display: "inline-flex", alignItems: "center", gap: 8, 
            background: "rgba(124, 58, 237, 0.1)", border: "1px solid rgba(124, 58, 237, 0.3)", 
            padding: "8px 20px", borderRadius: "99px", 
            fontSize: 14, fontWeight: 600, color: "#c4b5fd", 
            marginBottom: "2.5rem",
            boxShadow: "0 0 20px rgba(124, 58, 237, 0.2)"
          }}>
            <span style={{ 
              width: 8, height: 8, borderRadius: "50%", background: "#a78bfa",
              boxShadow: "0 0 10px #a78bfa", display: "inline-block" 
            }}></span> 
            New Batches Starting March 2026
          </div>

          {/* Headline */}
          <h1 style={{ 
            fontSize: "clamp(3.5rem, 7vw, 5.5rem)", 
            fontWeight: 800, 
            lineHeight: 1.05, 
            letterSpacing: "-2px", 
            marginBottom: "1.5rem",
            maxWidth: "900px"
          }}>
            Accelerate your <br/>
            <span className="gradient-text">technology career.</span>
          </h1>

          {/* Sub-headline */}
          <p style={{ 
            fontSize: "1.25rem", 
            color: "#94a3b8", 
            maxWidth: "650px", 
            margin: "0 auto 3rem", 
            lineHeight: 1.6 
          }}>
            Join industry-leading programs designed by experts. Master the modern stack, build real-world projects, and get hired faster.
          </p>

          <div style={{ display: "flex", gap: "1rem", justifyContent: "center", flexWrap: "wrap" }}>
            <button className="primary-btn" onClick={onLoginClick}>
              Explore Masterclasses
            </button>
            <button className="secondary-btn" style={{ padding: "14px 32px", fontSize: "16px" }}>
              View Syllabus
            </button>
          </div>
        </div>
      </section>

      {/* ── BENTO GRID / TRENDING PROGRAMS ── */}
      <section style={{ padding: "0 2rem 8rem", position: "relative", zIndex: 1 }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "3rem", flexWrap: "wrap", gap: "1rem" }}>
            <div>
              <h2 style={{ fontSize: "2.5rem", fontWeight: 800, letterSpacing: "-1px", marginBottom: "0.5rem" }}>
                Trending Programs
              </h2>
              <p style={{ fontSize: "1.1rem", color: "#94a3b8" }}>
                Highly rated courses structured for industry demands.
              </p>
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              {["Full-Stack", "Frontend", "Backend"].map((tag, i) => (
                <span key={i} style={{ padding: "6px 14px", background: "rgba(255,255,255,0.05)", borderRadius: "99px", fontSize: "13px", color: "#cbd5e1", border: "1px solid rgba(255,255,255,0.1)" }}>
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div style={{ 
            display: "grid", 
            gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", 
            gap: "2rem" 
          }}>
            {COURSES.map((c, i) => (
              <div key={i} className="glass-card" style={{ padding: "2.5rem", display: "flex", flexDirection: "column" }}>
                
                {/* Card Header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "2rem" }}>
                  <div style={{ 
                    width: 56, height: 56, borderRadius: 16, 
                    background: `linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.02))`,
                    border: `1px solid rgba(255,255,255,0.1)`, 
                    display: "grid", placeItems: "center", fontSize: 28,
                    boxShadow: `inset 0 0 20px ${c.color}20`
                  }}>
                    {c.icon}
                  </div>
                  <div style={{ 
                    background: `${c.color}20`, color: c.color, 
                    padding: "6px 12px", borderRadius: 99, 
                    fontSize: 12, fontWeight: 700,
                    border: `1px solid ${c.color}40`
                  }}>
                    {c.badge}
                  </div>
                </div>
                
                {/* Content */}
                <h3 style={{ fontSize: "1.5rem", fontWeight: 700, marginBottom: "1rem", lineHeight: 1.3 }}>
                  {c.title}
                </h3>
                <p style={{ fontSize: "1rem", color: "#94a3b8", lineHeight: 1.6, marginBottom: "2.5rem", flexGrow: 1 }}>
                  {c.desc}
                </p>
                
                {/* Footer */}
                <div style={{ 
                  display: "flex", justifyContent: "space-between", alignItems: "flex-end",
                  paddingTop: "1.5rem", borderTop: "1px solid rgba(255,255,255,0.1)" 
                }}>
                  <div>
                    <div style={{ fontSize: "0.85rem", color: "#64748b", marginBottom: "4px" }}>Investment</div>
                    <div style={{ fontSize: "1.75rem", fontWeight: 800, color: "#f8fafc" }}>
                      {c.price}
                    </div>
                  </div>
                  <div style={{ fontSize: "0.9rem", fontWeight: 500, color: c.color }}>
                    {c.enrolled}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ 
        borderTop: "1px solid rgba(255,255,255,0.05)", 
        padding: "4rem 2rem", 
        textAlign: "center",
        position: "relative",
        zIndex: 1,
        background: "rgba(0,0,0,0.2)"
      }}>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 10, marginBottom: "1.5rem" }}>
          <div style={{ 
            width: 32, height: 32, borderRadius: 8, 
            background: "linear-gradient(135deg, #4f46e5, #9333ea)", 
            display: "grid", placeItems: "center", fontSize: 16 
          }}>🎓</div>
          <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: "-0.5px" }}>EduTrack</div>
        </div>
        <p style={{ fontSize: "1rem", color: "#64748b", marginBottom: "2rem" }}>
          The MarvellousPortal ecosystem for next-generation tech professionals.
        </p>
        <div style={{ fontSize: "0.875rem", color: "#475569", maxWidth: "400px", margin: "0 auto" }}>
          © 2026 EduTrack Systems. All rights reserved.
        </div>
      </footer>
    </div>
  );
}