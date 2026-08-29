import { useCallback, useEffect, useMemo, useState } from "react";
import {
  enqueueSet,
  flushPendingSets,
  getPendingSets,
  isNetworkError
} from "../../features/student/offline-queue";
import { useStudentAuth } from "../../features/student/StudentAuthProvider";
import { studentApiClient } from "../../shared/http/http-client";
import type {
  Assignment,
  PagedResult,
  RoutineExerciseItem,
  RoutineVersionDetail,
  Workout
} from "./training-types";
import { unwrapPaged } from "./training-types";
import { nextTrainingLoad } from "../../features/student/progression";

type Draft = { reps: number; weight: number; rpe: number; warmup: boolean };
const numberFrom = (value?: string | null, fallback = 0): number =>
  Number(value?.match(/[\d.]+/)?.[0] ?? fallback);
const makeDrafts = (item?: RoutineExerciseItem): Draft[] =>
  Array.from({ length: item?.sets ?? 3 }, (_, i) => ({
    reps: numberFrom(item?.reps, 10),
    weight: numberFrom(item?.suggestedWeight, 0),
    rpe: 8,
    warmup: i === 0 && (item?.sets ?? 0) > 3
  }));

function Stepper({
  value,
  step,
  onChange
}: {
  value: number;
  step: number;
  onChange: (value: number) => void;
}): React.ReactElement {
  return (
    <div className="workout-stepper">
      <button type="button" onClick={() => onChange(Math.max(0, value - step))}>
        −
      </button>
      <strong>{value}</strong>
      <button type="button" onClick={() => onChange(value + step)}>
        +
      </button>
    </div>
  );
}

export function TodayRoutinePage(): React.ReactElement {
  const { student } = useStudentAuth();
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [version, setVersion] = useState<RoutineVersionDetail | null>(null);
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [exerciseIndex, setExerciseIndex] = useState(0);
  const [drafts, setDrafts] = useState<Record<string, Draft[]>>({});
  const [done, setDone] = useState<Record<string, number[]>>({});
  const [elapsed, setElapsed] = useState(0);
  const [rest, setRest] = useState(0);
  const [pending, setPending] = useState(getPendingSets().length);
  const [message, setMessage] = useState("");
  const current = version?.exercises[exerciseIndex];
  const sync = useCallback(async () => {
    const count = await flushPendingSets();
    setPending(getPendingSets().length);
    if (count) setMessage(`${count} series sincronizadas`);
  }, []);

  useEffect(() => {
    void sync();
    const online = () => void sync();
    window.addEventListener("online", online);
    return () => window.removeEventListener("online", online);
  }, [sync]);
  useEffect(() => {
    if (!workout) return;
    const timer = window.setInterval(() => setElapsed((v) => v + 1), 1000);
    return () => window.clearInterval(timer);
  }, [workout]);
  useEffect(() => {
    if (!rest) return;
    const timer = window.setInterval(() => setRest((v) => Math.max(0, v - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [rest]);
  useEffect(() => {
    if (!student) return;
    void (async () => {
      const assignments = unwrapPaged(
        await studentApiClient.get<PagedResult<Assignment> | Assignment[]>(
          `/training/assignments?organizationId=${student.organizationId}&studentId=${student.id}&limit=1`
        )
      );
      const active = assignments.at(0) ?? null;
      setAssignment(active);
      let detail: RoutineVersionDetail | null = null;
      if (active) {
        detail = await studentApiClient.get<RoutineVersionDetail>(
          `/training/routine-versions/${active.routineVersionId}`
        );
        setVersion(detail);
      }
      const sessions = unwrapPaged(
        await studentApiClient.get<PagedResult<Workout> | Workout[]>(
          `/training/workouts?organizationId=${student.organizationId}&studentId=${student.id}&limit=10`
        )
      );
      const running = sessions.find((item) => item.status === "IN_PROGRESS") ?? null;
      setWorkout(running);
      if (detail)
        setDrafts(
          Object.fromEntries(
            detail.exercises.map((item) => {
              const previous = sessions
                .filter((session) => session.status === "COMPLETED")
                .flatMap((session) => session.sets)
                .filter((set) => set.exerciseId === item.exercise.id);
              const target = nextTrainingLoad(
                item.progressionType,
                previous,
                item.reps,
                item.progressionConfig
              );
              return [
                item.id,
                makeDrafts(item).map((row) => ({ ...row, weight: target.weight || row.weight }))
              ];
            })
          )
        );
      if (running) {
        const grouped: Record<string, number[]> = {};
        for (const set of running.sets) {
          const key = set.exerciseId ?? "";
          grouped[key] = [...(grouped[key] ?? []), set.setNumber ?? 0];
        }
        setDone(grouped);
      }
    })().catch(() => setMessage("No pudimos cargar la rutina."));
  }, [student]);
  const completed = useMemo(
    () => Object.values(done).reduce((sum, values) => sum + values.length, 0),
    [done]
  );
  const total = useMemo(
    () => version?.exercises.reduce((sum, item) => sum + (item.sets ?? 3), 0) ?? 0,
    [version]
  );
  const formatTime = (seconds: number): string =>
    `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  async function start(): Promise<void> {
    if (!student || !assignment) return;
    const created = await studentApiClient.post<Workout>("/training/workouts", {
      organizationId: student.organizationId,
      studentId: student.id,
      routineAssignmentId: assignment.id,
      routineVersionId: assignment.routineVersionId
    });
    setWorkout(created);
    setElapsed(0);
  }
  function updateDraft(itemId: string, index: number, patch: Partial<Draft>): void {
    setDrafts((all) => ({
      ...all,
      [itemId]: (all[itemId] ?? []).map((row, i) => (i === index ? { ...row, ...patch } : row))
    }));
  }
  async function logSet(item: RoutineExerciseItem, index: number): Promise<void> {
    if (!workout || done[item.id]?.includes(index + 1)) return;
    const row = drafts[item.id]?.[index];
    if (!row) return;
    const payload = {
      clientMutationId: crypto.randomUUID(),
      exerciseId: item.exercise.id,
      setNumber: index + 1,
      reps: row.reps,
      weight: row.weight,
      rpe: row.rpe,
      isWarmup: row.warmup
    };
    try {
      await studentApiClient.post(`/training/workouts/${workout.id}/sets`, payload);
    } catch (error) {
      if (!isNetworkError(error)) throw error;
      enqueueSet(workout.id, payload);
      setPending(getPendingSets().length);
    }
    setDone((all) => ({ ...all, [item.id]: [...(all[item.id] ?? []), index + 1] }));
    setRest(item.restSeconds ?? 90);
  }
  async function finish(): Promise<void> {
    if (!workout) return;
    await sync();
    if (getPendingSets().length) {
      setMessage("Hay series pendientes. Finaliza cuando vuelva la conexion.");
      return;
    }
    await studentApiClient.patch(`/training/workouts/${workout.id}/complete`, {});
    setWorkout(null);
    setMessage("Entrenamiento completado. Buen trabajo.");
  }

  if (!assignment || !version)
    return (
      <section className="student-portal-page">
        <div className="surface-hero">
          <p className="section-kicker">Entrenar</p>
          <h1>Hoy descansas</h1>
          <p className="section-copy">No hay una rutina activa asignada.</p>
        </div>
      </section>
    );
  if (!workout)
    return (
      <section className="student-portal-page workout-ready">
        <div className="workout-cover">
          <span className="material-symbols-outlined">fitness_center</span>
        </div>
        <p className="section-kicker">Entrenamiento de hoy</p>
        <h1>{assignment.routine.name}</h1>
        <p>
          {version.exercises.length} ejercicios · {total} series · aprox.{" "}
          {Math.max(25, version.exercises.length * 7)} min
        </p>
        <div className="workout-preview-chips">
          {version.exercises.slice(0, 4).map((item) => (
            <span key={item.id}>{item.exercise.name}</span>
          ))}
        </div>
        <button className="start-workout-button" type="button" onClick={() => void start()}>
          <span className="material-symbols-outlined">play_arrow</span>Empezar entrenamiento
        </button>
      </section>
    );
  return (
    <section className="student-portal-page guided-workout">
      <header className="guided-header">
        <button type="button" onClick={() => setExerciseIndex(Math.max(0, exerciseIndex - 1))}>
          <span className="material-symbols-outlined">chevron_left</span>
        </button>
        <div>
          <span>{formatTime(elapsed)}</span>
          <b>
            {completed}/{total} series
          </b>
        </div>
        <button type="button" onClick={() => void finish()}>
          Finalizar
        </button>
      </header>
      <span className="workout-progress">
        <i style={{ width: `${total ? (completed / total) * 100 : 0}%` }} />
      </span>
      {current ? (
        <>
          <div className="exercise-focus">
            <div
              className="exercise-media"
              style={
                current.exercise.imageUrl
                  ? { backgroundImage: `url(${current.exercise.imageUrl})` }
                  : undefined
              }
            >
              <span className="material-symbols-outlined">fitness_center</span>
            </div>
            <div>
              <p className="section-kicker">
                Ejercicio {exerciseIndex + 1} de {version.exercises.length}
                {current.supersetGroup ? ` · Superserie ${current.supersetGroup}` : ""}
              </p>
              <h1>{current.exercise.name}</h1>
              <p>
                {current.exercise.muscleGroup}
                {current.exercise.equipment ? ` · ${current.exercise.equipment}` : ""}
              </p>
            </div>
          </div>
          <div className="set-table">
            <div className="set-table-head">
              <span>Serie</span>
              <span>kg</span>
              <span>reps</span>
              <span>RPE</span>
              <span />
            </div>
            {(drafts[current.id] ?? []).map((row, index) => {
              const checked = done[current.id]?.includes(index + 1);
              return (
                <div className={`set-row ${checked ? "complete" : ""}`} key={index}>
                  <button
                    className={`warmup-toggle ${row.warmup ? "active" : ""}`}
                    type="button"
                    onClick={() => updateDraft(current.id, index, { warmup: !row.warmup })}
                  >
                    {row.warmup ? "C" : index + 1}
                  </button>
                  <Stepper
                    value={row.weight}
                    step={2.5}
                    onChange={(value) => updateDraft(current.id, index, { weight: value })}
                  />
                  <Stepper
                    value={row.reps}
                    step={1}
                    onChange={(value) => updateDraft(current.id, index, { reps: value })}
                  />
                  <button
                    className="rpe-button"
                    type="button"
                    onClick={() =>
                      updateDraft(current.id, index, { rpe: row.rpe >= 10 ? 6 : row.rpe + 0.5 })
                    }
                  >
                    {row.rpe}
                  </button>
                  <button
                    className="set-check"
                    type="button"
                    onClick={() => void logSet(current, index)}
                  >
                    <span className="material-symbols-outlined">
                      {checked ? "check" : "radio_button_unchecked"}
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
          <div className="exercise-nav">
            <button
              disabled={exerciseIndex === 0}
              type="button"
              onClick={() => setExerciseIndex(exerciseIndex - 1)}
            >
              Anterior
            </button>
            <button
              disabled={exerciseIndex === version.exercises.length - 1}
              type="button"
              onClick={() => setExerciseIndex(exerciseIndex + 1)}
            >
              Siguiente <span className="material-symbols-outlined">arrow_forward</span>
            </button>
          </div>
        </>
      ) : null}
      {rest > 0 ? (
        <div className="rest-dock">
          <div>
            <span>Descanso</span>
            <strong>{formatTime(rest)}</strong>
          </div>
          <button type="button" onClick={() => setRest((v) => v + 30)}>
            +30s
          </button>
          <button type="button" onClick={() => setRest(0)}>
            Omitir
          </button>
        </div>
      ) : null}
      {pending ? (
        <p className="offline-pill">
          <span className="material-symbols-outlined">cloud_off</span>
          {pending} series guardadas offline
        </p>
      ) : null}
      {message ? <p className="workout-message">{message}</p> : null}
    </section>
  );
}
