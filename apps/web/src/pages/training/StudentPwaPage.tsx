import { Link } from "react-router-dom";

import { useStudentAuth } from "../../features/student/StudentAuthProvider";

export function StudentPwaPage(): React.ReactElement {
  const { student } = useStudentAuth();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "24px", paddingTop: "8px" }}>
      {/* Profile Header Section */}
      <section className="glass-panel" style={{ borderRadius: "24px", padding: "24px", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: "200%", height: "200px", background: "radial-gradient(ellipse at top, rgba(230,255,0,0.2), transparent, transparent)", pointerEvents: "none" }}></div>
        
        <div style={{ position: "relative", marginBottom: "16px", marginTop: "8px" }}>
          <div style={{ width: "112px", height: "112px", borderRadius: "50%", backgroundColor: "var(--color-surface-muted)", border: "2px solid rgba(255,255,255,0.1)", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span className="material-symbols-outlined" style={{ fontSize: "48px", color: "var(--color-muted)" }}>person</span>
          </div>
          <div style={{ position: "absolute", bottom: "-8px", left: "50%", transform: "translateX(-50%)", backgroundColor: "var(--color-brand)", color: "#000", padding: "4px 12px", borderRadius: "9999px", fontSize: "10px", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.05em", border: "2px solid #000", whiteSpace: "nowrap" }}>
            Active
          </div>
        </div>

        <div style={{ width: "100%", marginBottom: "24px", zIndex: 10 }}>
          <h2 style={{ fontSize: "2rem", color: "#ffffff", lineHeight: 1.1, letterSpacing: "-0.02em", margin: "0 0 8px 0" }}>
            {student ? `${student.firstName} ${student.lastName}` : "Alumno"}
          </h2>
          <p style={{ color: "var(--color-muted)", fontSize: "0.875rem", display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", margin: 0 }}>
            <span style={{ backgroundColor: "rgba(255,255,255,0.1)", padding: "2px 8px", borderRadius: "4px", fontFamily: "monospace", fontSize: "0.75rem" }}>
              ID: {student?.id.slice(0, 8).toUpperCase() ?? "LFT-0000"}
            </span>
          </p>
        </div>

        <div style={{ display: "flex", justifyContent: "center", gap: "12px", width: "100%", zIndex: 10 }}>
          <Link to="/student/today" className="btn-premium" style={{ flex: 1, textDecoration: "none" }}>
            <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>play_arrow</span>
            <span>Entrenar</span>
          </Link>
          <Link to="/student/progress" className="btn-premium-secondary" style={{ flex: 1, textDecoration: "none" }}>
            <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>trending_up</span>
            <span>Progreso</span>
          </Link>
        </div>
      </section>

      {/* Quick Actions Grid */}
      <section style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
        <Link to="/student/history" className="glass-panel" style={{ padding: "20px", borderRadius: "20px", textDecoration: "none", color: "var(--color-text)", display: "flex", flexDirection: "column", gap: "16px", transition: "all 0.2s" }}>
          <div style={{ width: "40px", height: "40px", borderRadius: "12px", backgroundColor: "rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span className="material-symbols-outlined">history</span>
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: "1rem" }}>Historial</h3>
            <p style={{ margin: "2px 0 0", fontSize: "0.75rem", color: "var(--color-muted)" }}>Tus sesiones previas</p>
          </div>
        </Link>
        
        <Link to="/student/goals" className="glass-panel" style={{ padding: "20px", borderRadius: "20px", textDecoration: "none", color: "var(--color-text)", display: "flex", flexDirection: "column", gap: "16px", transition: "all 0.2s" }}>
          <div style={{ width: "40px", height: "40px", borderRadius: "12px", backgroundColor: "rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span className="material-symbols-outlined">flag</span>
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: "1rem" }}>Objetivos</h3>
            <p style={{ margin: "2px 0 0", fontSize: "0.75rem", color: "var(--color-muted)" }}>Comentarios y metas</p>
          </div>
        </Link>
      </section>
    </div>
  );
}
