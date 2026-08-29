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
          <div className="workout-history-list">
            {workouts.map((workout) => (
              <article className="history-workout-card" key={workout.id}>
                <div className="history-workout-date">
                  <b>{new Date(workout.startedAt).getDate()}</b>
                  <span>
                    {new Date(workout.startedAt).toLocaleDateString("es-AR", { month: "short" })}
                  </span>
                </div>
                <div className="history-workout-info">
                  <div>
                    <strong>Entrenamiento</strong>
                    <Badge>{workout.status === "COMPLETED" ? "Completado" : "En curso"}</Badge>
                  </div>
                  <p>
                    {[...new Set(workout.sets.map((set) => set.exercise?.name).filter(Boolean))]
                      .slice(0, 3)
                      .join(" · ") || "Sin ejercicios"}
                  </p>
                  <small>
                    {workout.sets.length} series ·{" "}
                    {Math.round(
                      workout.sets.reduce(
                        (sum, set) => sum + (set.weight ?? 0) * (set.reps ?? 0),
                        0
                      )
                    ).toLocaleString("es-AR")}{" "}
                    kg de volumen
                  </small>
                </div>
                <span className="material-symbols-outlined">chevron_right</span>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState title="Todavia no registraste entrenamientos." />
        )}
      </section>
    </section>
  );
}
