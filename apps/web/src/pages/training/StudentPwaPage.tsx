import { Link } from "react-router-dom";

import { useStudentAuth } from "../../features/student/StudentAuthProvider";

export function StudentPwaPage(): React.ReactElement {
  const { student } = useStudentAuth();

  return (
    <section className="student-portal-page student-home">
      <div className="mobile-hero-grid">
        <div className="surface-hero">
          <p className="section-kicker">Perfil de alumno</p>
          <div>
            <h1>{student ? `${student.firstName} ${student.lastName}` : "Alumno"}</h1>
            <p className="section-copy">
              Accesos mobile-first a rutina, progreso, historial y comunicacion.
            </p>
          </div>
          <div className="action-row">
            <Link className="button-link" to="/student/today">
              <span className="material-symbols-outlined">play_arrow</span>
              Empezar rutina
            </Link>
            <Link className="button-link secondary" to="/student/progress">
              Ver progreso
            </Link>
          </div>
        </div>

        <section className="glass-panel">
          <div className="panel-header">
            <h2>Datos del alumno</h2>
          </div>
          <p className="muted">
            Tu rutina, progreso e historial se cargan con la cuenta del alumno autenticado.
          </p>
        </section>
      </div>

      <section className="glass-panel">
        <div className="panel-header">
          <h2>Accesos</h2>
        </div>
        <div className="stack">
          <Link className="card" to="/student/today">
            Rutina del dia
          </Link>
          <Link className="card" to="/student/history">
            Historial
          </Link>
          <Link className="card" to="/student/progress">
            Progreso
          </Link>
          <Link className="card" to="/student/goals">
            Objetivos y comentarios
          </Link>
        </div>
      </section>
    </section>
  );
}
