import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { useStudentAuth } from "../../features/student/StudentAuthProvider";
import { Badge } from "../../shared/components/Badge";
import { EmptyState } from "../../shared/components/EmptyState";
import { studentApiClient } from "../../shared/http/http-client";
import type { PagedResult, Workout } from "./training-types";
import { unwrapPaged } from "./training-types";

export function WorkoutLogPage(): React.ReactElement {
  const { student } = useStudentAuth();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!student) return;

    setLoading(true);
    void studentApiClient
      .get<PagedResult<Workout> | Workout[]>(
        `/training/workouts?organizationId=${student.organizationId}&studentId=${student.id}`
      )
      .then((response) => setWorkouts(unwrapPaged(response)))
      .catch(() => setWorkouts([]))
      .finally(() => setLoading(false));
  }, [student]);

  const lastWorkout = workouts.at(0);

  return (
    <section className="student-portal-page">
      <div className="surface-hero">
        <p className="section-kicker">Historial</p>
        <h1>Tus entrenamientos</h1>
        <p className="section-copy">
          {lastWorkout
            ? `Ultima sesion: ${new Date(lastWorkout.startedAt).toLocaleDateString()}.`
            : "Sesiones que ya completaste o dejaste en curso."}{" "}
          <Link className="section-link" to="/student/progress">
            Ver estadisticas completas
          </Link>
        </p>
      </div>

      <section className="glass-panel">
        <div className="panel-header">
          <h2>Sesiones</h2>
          <span className="chip active">{workouts.length} registros</span>
        </div>
        {loading ? (
          <p className="muted">Cargando historial...</p>
        ) : workouts.length ? (
          <ul className="timeline">
            {workouts.map((workout) => (
              <li key={workout.id}>
                <div className="row-between">
                  <strong>
                    {workout.startedAt ? new Date(workout.startedAt).toLocaleString() : "Sin fecha"}
                  </strong>
                  <Badge>{workout.status}</Badge>
                </div>
                <span className="muted">{workout.sets?.length ?? 0} series registradas</span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="Todavia no registraste entrenamientos." />
        )}
      </section>
    </section>
  );
}
