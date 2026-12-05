import { NavLink, Outlet, useLocation } from "react-router-dom";

import { useStudentAuth } from "../features/student/StudentAuthProvider";

const studentNavItems = [
  { icon: "home", label: "Inicio", to: "/student" },
  { icon: "calendar_month", label: "Plan", to: "/student/plan" },
  { icon: "bar_chart", label: "Estadisticas", to: "/student/progress" },
  { icon: "format_list_bulleted", label: "Ejercicios", to: "/student/exercises" }
];

export function StudentPortalLayout(): React.ReactElement {
  const auth = useStudentAuth();
  const location = useLocation();
  const isLogin = location.pathname === "/student/login";

  return (
    <div className="student-portal-shell">
      <main className="student-portal-main">
        <Outlet />
      </main>

      {!isLogin && auth.status === "authenticated" ? (
        <nav className="student-portal-nav" aria-label="Navegacion del alumno">
          {studentNavItems.slice(0, 2).map((item) => (
            <NavLink end={item.to === "/student"} key={item.to} to={item.to}>
              <span className="material-symbols-outlined">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
          <NavLink className="student-start-tab" to="/student/today">
            <span className="student-start-circle">
              <span className="material-symbols-outlined">fitness_center</span>
            </span>
            <b>Empezar</b>
          </NavLink>
          {studentNavItems.slice(2).map((item) => (
            <NavLink key={item.to} to={item.to}>
              <span className="material-symbols-outlined">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
      ) : null}
    </div>
  );
}
