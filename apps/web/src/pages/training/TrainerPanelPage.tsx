import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card } from "../../shared/components/Card";
import { useCurrentOrganization } from "../operations/use-current-organization";
import { apiClient } from "../../shared/http/http-client";

type Panel = {
  trainedToday: number;
  inactiveStudents: number;
  students: Array<{ id: string; firstName: string; lastName: string }>;
  goals: Array<{ id: string; title: string }>;
};

export function TrainerPanelPage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const [panel, setPanel] = useState<Panel | null>(null);
  useEffect(() => {
    if (organization)
      void apiClient
        .get<Panel>(`/training/trainer-panel?organizationId=${organization.id}`)
        .then(setPanel);
  }, [organization]);
  return (
    <section className="page-surface">
      <div className="surface-hero">
        <p className="section-kicker">Entrenador</p>
        <div className="page-header">
          <div>
            <h1>Panel del entrenador</h1>
            <p className="section-copy">
              Seguimiento operativo de alumnos, objetivos, rutinas y actividad reciente.
            </p>
          </div>
        </div>
      </div>
      <div className="metric-grid">
        <Card>
          <span>Entrenaron hoy</span>
          <strong>{panel?.trainedToday ?? 0}</strong>
        </Card>
        <Card>
          <span>Alumnos inactivos</span>
          <strong>{panel?.inactiveStudents ?? 0}</strong>
        </Card>
        <Card>
          <span>Alumnos visibles</span>
          <strong>{panel?.students.length ?? 0}</strong>
        </Card>
        <Card>
          <span>Objetivos abiertos</span>
          <strong>{panel?.goals.length ?? 0}</strong>
        </Card>
      </div>

      <div className="operational-grid">
        <section className="glass-panel">
          <div className="panel-header">
            <h2>Alumnos</h2>
            <Link className="button-link secondary" to="/routines">
              Asignar rutina
            </Link>
          </div>
          {panel?.students.length ? (
            <div className="session-list">
              {panel.students.map((student) => (
                <Link key={student.id} to={`/students/${student.id}`}>
                  <article className="session-row">
                    <span className="session-time">
                      <strong>
                        {student.firstName.at(0)}
                        {student.lastName.at(0)}
                      </strong>
                      <small>Alumno</small>
                    </span>
                    <span className="session-divider" />
                    <span>
                      <strong>
                        {student.firstName} {student.lastName}
                      </strong>
                      <small>Ver perfil: rutina, sesiones, progreso y evaluaciones.</small>
                    </span>
                    <span className="material-symbols-outlined">monitoring</span>
                  </article>
                </Link>
              ))}
            </div>
          ) : (
            <p className="muted">Todavia no hay alumnos visibles para este entrenador.</p>
          )}
        </section>

        <section className="glass-panel">
          <div className="panel-header">
            <h2>Objetivos abiertos</h2>
            <Link className="button-link secondary" to="/routines">
              Crear rutina
            </Link>
          </div>
          {panel?.goals.length ? (
            <ul className="timeline compact">
              {panel.goals.map((goal) => (
                <li key={goal.id}>
                  <strong>{goal.title}</strong>
                  <span className="muted">Pendiente de seguimiento tecnico.</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">No hay objetivos abiertos.</p>
          )}
        </section>
      </div>
    </section>
  );
}
