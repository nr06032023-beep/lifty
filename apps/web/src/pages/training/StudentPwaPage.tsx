import { Link } from "react-router-dom";

import { useStudentAuth } from "../../features/student/StudentAuthProvider";

const ACTIONS: Array<{
  to: string;
  icon: string;
  label: string;
  description: string;
  primary?: boolean;
}> = [
  {
    to: "/student/today",
    icon: "play_arrow",
    label: "Rutina del día",
    description: "Comenzar entrenamiento",
    primary: true
  },
  {
    to: "/student/history",
    icon: "history",
    label: "Historial",
    description: "Sesiones pasadas"
  },
  {
    to: "/student/progress",
    icon: "trending_up",
    label: "Progreso",
    description: "Peso y evolución"
  },
  {
    to: "/student/goals",
    icon: "flag",
    label: "Objetivos",
    description: "Metas y mensajes"
  }
];


export function StudentPwaPage(): React.ReactElement {
  const { student } = useStudentAuth();

  const greeting = (() => {
    const hour = new Date().getHours();
    if (hour < 13) return "Buenos días";
    if (hour < 20) return "Buenas tardes";
    return "Buenas noches";
  })();

  return (
    <section className="student-portal-page">
      <div className="student-home-hero">
        <p className="student-home-greeting">{greeting} 👋</p>
        <h1>{student ? `${student.firstName} ${student.lastName}` : "Bienvenido"}</h1>
        <p>¿Listo para entrenar? Tu rutina te está esperando.</p>
      </div>

      <div className="student-action-grid">
        {ACTIONS.map((action) => (
          <Link
            className={`student-action-card${action.primary ? " primary" : ""}`}
            key={action.to}
            to={action.to}
          >
            <div className="student-action-card__icon">
              <span className="material-symbols-outlined">{action.icon}</span>
            </div>
            <div className="student-action-card__label">
              <strong>{action.label}</strong>
              <span>{action.description}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
