import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useStudentAuth } from "../../features/student/StudentAuthProvider";
import { studentApiClient } from "../../shared/http/http-client";
import type { Assignment, PagedResult, Workout } from "./training-types";
import { unwrapPaged } from "./training-types";

type Metric = { id: string; bodyWeight?: number | null; recordedAt: string };
type Progress = { completedWorkouts: number; metrics: Metric[] };
const DAYS = ["L", "M", "M", "J", "V", "S", "D"];
const mondayIndex = (day: number): number => (day === 0 ? 6 : day - 1);

export function StudentPwaPage(): React.ReactElement {
  const { student } = useStudentAuth();
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [weekOffset, setWeekOffset] = useState(0);
  useEffect(() => {
    if (!student) return;
    void Promise.all([
      studentApiClient.get<PagedResult<Assignment> | Assignment[]>(
        `/training/assignments?organizationId=${student.organizationId}&studentId=${student.id}&limit=1`
      ),
      studentApiClient.get<PagedResult<Workout> | Workout[]>(
        `/training/workouts?organizationId=${student.organizationId}&studentId=${student.id}&limit=200`
      ),
      studentApiClient.get<Progress>(
        `/training/progress?organizationId=${student.organizationId}&studentId=${student.id}&periodDays=30`
      )
    ])
      .then(([a, w, p]) => {
        setAssignment(unwrapPaged(a).at(0) ?? null);
        setWorkouts(unwrapPaged(w));
        setProgress(p);
      })
      .catch(() => undefined);
  }, [student]);
  const today = new Date();
  const todayIndex = mondayIndex(today.getDay());
  const days = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => {
        const date = new Date();
        date.setDate(date.getDate() - todayIndex + index + weekOffset * 7);
        return date;
      }),
    [todayIndex, weekOffset]
  );
  const workoutDates = new Set(
    workouts.filter((w) => w.status === "COMPLETED").map((w) => w.startedAt.slice(0, 10))
  );
  const latest = progress?.metrics.at(0);
  const previous = progress?.metrics.at(1);
  const delta =
    latest?.bodyWeight && previous?.bodyWeight ? latest.bodyWeight - previous.bodyWeight : null;
  const points = [...(progress?.metrics ?? [])]
    .reverse()
    .filter((m) => m.bodyWeight != null)
    .slice(-12);
  const weights = points.map((p) => p.bodyWeight ?? 0);
  const min = Math.min(...weights, 70) - 1;
  const max = Math.max(...weights, 80) + 1;
  const polyline = points
    .map(
      (p, i) =>
        `${points.length < 2 ? 50 : (i / (points.length - 1)) * 100},${90 - (((p.bodyWeight ?? min) - min) / (max - min)) * 70}`
    )
    .join(" ");
  const thisWeek = days.filter((day) => workoutDates.has(day.toISOString().slice(0, 10))).length;
  const inProgress = workouts.some((w) => w.status === "IN_PROGRESS");
  return (
    <section className="student-portal-page opengym-home">
      <header className="og-page-header">
        <div>
          <h1>Hola, {student?.firstName}</h1>
          <p>
            {today.toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" })}
          </p>
        </div>
        <Link className="icon-button" to="/student/settings">
          <span className="material-symbols-outlined">settings</span>
        </Link>
      </header>
      <section className="og-card">
        <div className="week-heading">
          <button onClick={() => setWeekOffset((v) => v - 1)} type="button">
            <span className="material-symbols-outlined">chevron_left</span>
          </button>
          <span>
            {weekOffset === 0
              ? "Esta semana"
              : `${days[0]?.getDate()} ${days[0]?.toLocaleDateString("es-AR", { month: "short" })} – ${days[6]?.getDate()} ${days[6]?.toLocaleDateString("es-AR", { month: "short" })}`}
          </span>
          <button onClick={() => setWeekOffset((v) => v + 1)} type="button">
            <span className="material-symbols-outlined">chevron_right</span>
          </button>
        </div>
        <div className="og-week">
          {days.map((day, index) => {
            const iso = day.toISOString().slice(0, 10);
            return (
              <div className={index === todayIndex && weekOffset === 0 ? "today" : ""} key={iso}>
                <span>{DAYS[index]}</span>
                <b>{day.getDate()}</b>
                <i className={workoutDates.has(iso) ? "done" : index % 2 === 0 ? "plan" : ""} />
              </div>
            );
          })}
        </div>
        <Link className="today-action" to="/student/today">
          <span className="today-action-icon material-symbols-outlined">
            {inProgress ? "timer" : assignment ? "fitness_center" : "bedtime"}
          </span>
          <span>
            <small>Hoy</small>
            <strong>
              {inProgress
                ? "Entrenamiento en curso"
                : (assignment?.routine.name ?? "Dia de descanso")}
            </strong>
          </span>
          <b>{inProgress ? "Continuar" : assignment ? "Empezar" : "+"}</b>
        </Link>
      </section>
      <section className="og-card">
        <div className="og-card-title">
          <h2>Peso corporal</h2>
          <div>
            <Link to="/student/progress">Objetivo</Link>
            <Link to="/student/progress">+ Registrar</Link>
          </div>
        </div>
        {latest?.bodyWeight ? (
          <>
            <div className="weight-reading">
              <strong>
                {latest.bodyWeight}
                <small> kg</small>
              </strong>
              {delta ? (
                <span>
                  {delta > 0 ? "↑" : "↓"} {Math.abs(delta).toFixed(1)}
                </span>
              ) : null}
              <time>{new Date(latest.recordedAt).toLocaleDateString("es-AR")}</time>
            </div>
            <svg className="weight-sparkline" preserveAspectRatio="none" viewBox="0 0 100 100">
              <polyline points={polyline} />
            </svg>
          </>
        ) : (
          <p className="muted">
            Registra tu peso para empezar la curva. Tambien te lo pediremos antes de entrenar.
          </p>
        )}
      </section>
      <Link className="og-card streak-card" to="/student/progress">
        <div>
          <strong>
            <span className="material-symbols-outlined">local_fire_department</span>
            {thisWeek} semanas de constancia
          </strong>
          <small>
            {thisWeek} / 3 esta semana · {progress?.completedWorkouts ?? 0} entrenamientos totales
          </small>
        </div>
        <span className="material-symbols-outlined">calendar_month</span>
      </Link>
    </section>
  );
}
