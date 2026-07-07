import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { useStudentAuth } from "../../features/student/StudentAuthProvider";
import { Card } from "../../shared/components/Card";
import { EmptyState } from "../../shared/components/EmptyState";
import { studentApiClient } from "../../shared/http/http-client";
import type { Assignment, Exercise, PagedResult, RoutineVersionDetail } from "./training-types";
import { unwrapPaged } from "./training-types";

type ProgressSnapshot = {
  periodComparison?: {
    current: { workouts: number; totalMinutes: number; totalVolume: number };
  };
};

// Icono decorativo por categoria de ejercicio. Es solo un placeholder visual:
// cuando un ejercicio tenga imageUrl cargado (ver biblioteca de ejercicios),
// la miniatura usa esa foto en lugar del icono.
const CATEGORY_ICONS: Record<string, string> = {
  Empuje: "fitness_center",
  Traccion: "sync_alt",
  Pierna: "directions_walk",
  Hombro: "accessibility_new",
  Brazo: "fitness_center",
  Core: "self_improvement",
  Cardio: "directions_run"
};

function iconForCategory(category: string): string {
  return CATEGORY_ICONS[category] ?? "fitness_center";
}

export function StudentPwaPage(): React.ReactElement {
  const { student } = useStudentAuth();
  const [loading, setLoading] = useState(true);
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [version, setVersion] = useState<RoutineVersionDetail | null>(null);
  const [snapshot, setSnapshot] = useState<ProgressSnapshot | null>(null);
  const [featuredExercises, setFeaturedExercises] = useState<Exercise[]>([]);

  useEffect(() => {
    if (!student) return;

    void (async () => {
      setLoading(true);
      try {
        const [assignments, progress, exercises] = await Promise.all([
          studentApiClient.get<PagedResult<Assignment> | Assignment[]>(
            `/training/assignments?organizationId=${student.organizationId}&studentId=${student.id}&limit=1`
          ),
          studentApiClient.get<ProgressSnapshot>(
            `/training/progress?organizationId=${student.organizationId}&studentId=${student.id}&periodDays=7`
          ),
          studentApiClient.get<PagedResult<Exercise> | Exercise[]>(
            `/training/exercises?organizationId=${student.organizationId}&limit=6`
          )
        ]);

        const current = unwrapPaged(assignments).at(0) ?? null;
        setAssignment(current);
        setSnapshot(progress);
        setFeaturedExercises(unwrapPaged(exercises));

        setVersion(
          current
            ? await studentApiClient.get<RoutineVersionDetail>(
                `/training/routine-versions/${current.routineVersionId}`
              )
            : null
        );
      } catch {
        setAssignment(null);
        setVersion(null);
        setSnapshot(null);
        setFeaturedExercises([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [student]);

  const previewExercises = version?.exercises.slice(0, 3) ?? [];
  const remainingCount = version
    ? Math.max(0, version.exercises.length - previewExercises.length)
    : 0;
  const week = snapshot?.periodComparison?.current;

  return (
    <section className="student-portal-page student-home">
      <div className="student-home-banner">
        <p className="student-home-banner__kicker">Hola de nuevo</p>
        <h1>{student ? student.firstName : "Alumno"}</h1>
        <p>Segui tu rutina, revisa tu progreso y mantente en contacto con tu entrenador.</p>
        <Link className="student-home-banner__cta" to="/student/today">
          <span className="material-symbols-outlined">play_arrow</span>
          {assignment ? "Continuar rutina" : "Ver mi rutina"}
        </Link>
      </div>

      <section className="student-today-card">
        <div className="student-today-card__header">
          <div>
            <p className="section-kicker">Tu rutina de hoy</p>
            <h2>{assignment ? assignment.routine.name : "Todavia sin rutina asignada"}</h2>
          </div>
          <Link className="icon-button" title="Ver rutina completa" to="/student/today">
            <span className="material-symbols-outlined">arrow_forward</span>
          </Link>
        </div>

        {loading ? (
          <p className="muted">Cargando tu rutina...</p>
        ) : !assignment ? (
          <EmptyState title="Hablá con tu entrenador para que te asigne una rutina." />
        ) : (
          <>
            <ul className="student-today-exercise-list">
              {previewExercises.map((item) => (
                <li className="student-today-exercise" key={item.id}>
                  <span className="student-today-exercise__icon material-symbols-outlined">
                    {iconForCategory(item.exercise.category)}
                  </span>
                  <div>
                    <strong>{item.exercise.name}</strong>
                    <span>
                      {item.sets ? `${item.sets} series` : "Series libres"}
                      {item.reps ? ` x ${item.reps}` : ""}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
            {remainingCount > 0 ? (
              <p className="student-today-exercise-more">+{remainingCount} ejercicios mas</p>
            ) : null}
          </>
        )}
      </section>

      <section className="glass-panel">
        <div className="panel-header">
          <h2>Esta semana</h2>
          <Link className="section-link" to="/student/progress">
            Ver progreso completo
            <span className="material-symbols-outlined">arrow_forward</span>
          </Link>
        </div>
        <div className="metric-grid">
          <Card>
            <span>Entrenamientos</span>
            <strong>{week?.workouts ?? 0}</strong>
          </Card>
          <Card>
            <span>Minutos entrenados</span>
            <strong>{week?.totalMinutes ?? 0}</strong>
          </Card>
          <Card>
            <span>Volumen levantado</span>
            <strong>{week?.totalVolume ?? 0} kg</strong>
          </Card>
        </div>
      </section>

      {featuredExercises.length ? (
        <section>
          <div className="panel-header">
            <h2>Del catalogo de ejercicios</h2>
            <span className="chip active">{featuredExercises.length}</span>
          </div>
          <div className="student-exercise-strip">
            {featuredExercises.map((exercise) => (
              <div className="student-exercise-tile" key={exercise.id}>
                <div
                  className="student-exercise-tile__media"
                  style={
                    exercise.imageUrl ? { backgroundImage: `url(${exercise.imageUrl})` } : undefined
                  }
                >
                  {!exercise.imageUrl ? (
                    <span className="material-symbols-outlined">
                      {iconForCategory(exercise.category)}
                    </span>
                  ) : null}
                  {exercise.videoUrl ? (
                    <span className="student-exercise-tile__badge material-symbols-outlined">
                      play_circle
                    </span>
                  ) : null}
                </div>
                <strong>{exercise.name}</strong>
                <span>{exercise.muscleGroup}</span>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </section>
  );
}
