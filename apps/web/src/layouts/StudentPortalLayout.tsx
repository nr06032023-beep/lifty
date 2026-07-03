import { NavLink, Outlet, useLocation } from "react-router-dom";

import { useStudentAuth } from "../features/student/StudentAuthProvider";

const studentNavItems = [
  { icon: "home", label: "Inicio", to: "/student" },
  { icon: "fitness_center", label: "Rutina", to: "/student/today" },
  { icon: "history", label: "Historial", to: "/student/history" },
  { icon: "trending_up", label: "Progreso", to: "/student/progress" },
  { icon: "flag", label: "Objetivos", to: "/student/goals" }
];

export function StudentPortalLayout(): React.ReactElement {
  const auth = useStudentAuth();
  const location = useLocation();
  const isLogin = location.pathname === "/student/login";

  return (
    <div className="student-portal-shell">
      <header className="student-portal-header">
        <div className="brand-mark">
          <span className="material-symbols-outlined">exercise</span>
          <strong>Lifty</strong>
        </div>
        {auth.status === "authenticated" ? (
          <button
            className="icon-button"
            style={{ color: "var(--color-muted)" }}
            title="Cerrar sesión"
            type="button"
            onClick={() => void auth.logout()}
          >
            <span className="material-symbols-outlined">logout</span>
          </button>
        ) : null}
      </header>

      <main className="student-portal-main">
        <Outlet />
      </main>

      {!isLogin && auth.status === "authenticated" ? (
        <nav className="student-portal-nav" aria-label="Navegacion del alumno">
          {studentNavItems.map((item) => (
            <NavLink end={item.to === "/student"} key={item.to} to={item.to}>
              <span className="material-symbols-outlined">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
      ) : null}
    </div>
  );
}
