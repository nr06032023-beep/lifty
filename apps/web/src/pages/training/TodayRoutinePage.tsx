import type { FormEvent } from "react";
import { useEffect, useState } from "react";

import { useStudentAuth } from "../../features/student/StudentAuthProvider";
import { Badge } from "../../shared/components/Badge";
import { EmptyState } from "../../shared/components/EmptyState";
import { Input } from "../../shared/components/Input";
import { Select } from "../../shared/components/Select";
import { getFormString } from "../../shared/forms/form-data";
import { studentApiClient } from "../../shared/http/http-client";
import type { Assignment, PagedResult, RoutineVersionDetail, Workout } from "./training-types";
import { unwrapPaged } from "./training-types";

type LoggedSet = {
  id: string;
  exerciseId: string;
  exerciseName: string;
  setNumber: number;
  reps?: number | null;
  weight?: number | null;
};

export function TodayRoutinePage(): React.ReactElement {
  const { student } = useStudentAuth();
  const [loading, setLoading] = useState(true);
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [version, setVersion] = useState<RoutineVersionDetail | null>(null);
  const [activeWorkout, setActiveWorkout] = useState<Workout | null>(null);
  const [loggedSets, setLoggedSets] = useState<LoggedSet[]>([]);
  const [selectedExerciseId, setSelectedExerciseId] = useState("");

  useEffect(() => {
    if (!student) return;

    void (async () => {
      setLoading(true);
      try {
        const assignments = await studentApiClient.get<PagedResult<Assignment> | Assignment[]>(
          `/training/assignments?organizationId=${student.organizationId}&studentId=${student.id}&limit=1`
        );
        const current = unwrapPaged(assignments).at(0) ?? null;
        setAssignment(current);

        if (current) {
          const versionDetail = await studentApiClient.get<RoutineVersionDetail>(
            `/training/routine-versions/${current.routineVersionId}`
          );
          setVersion(versionDetail);
          setSelectedExerciseId(versionDetail.exercises.at(0)?.exercise.id ?? "");
        }

        const workouts = await studentApiClient.get<PagedResult<Workout> | Workout[]>(
          `/training/workouts?organizationId=${student.organizationId}&studentId=${student.id}&limit=1`
        );
        const lastWorkout = unwrapPaged(workouts).at(0) ?? null;
        setActiveWorkout(lastWorkout?.status === "IN_PROGRESS" ? lastWorkout : null);
      } catch {
        setAssignment(null);
        setVersion(null);
        setActiveWorkout(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [student]);

  async function startWorkout(): Promise<void> {
    if (!student || !assignment) return;

    const workout = await studentApiClient.post<Workout>("/training/workouts", {
      organizationId: student.organizationId,
      studentId: student.id,
      routineAssignmentId: assignment.id,
      routineVersionId: assignment.routineVersionId
    });

    setActiveWorkout(workout);
    setLoggedSets([]);
  }

  function nextSetNumberFor(exerciseId: string): number {
    return loggedSets.filter((set) => set.exerciseId === exerciseId).length + 1;
  }

  async function logSet(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!activeWorkout || !selectedExerciseId) return;

    const form = new FormData(event.currentTarget);
    const exerciseName =
      version?.exercises.find((item) => item.exercise.id === selectedExerciseId)?.exercise.name ??
      "Ejercicio";
    const reps = getFormString(form, "reps");
    const weight = getFormString(form, "weight");
    const setNumber = nextSetNumberFor(selectedExerciseId);

    const set = await studentApiClient.post<{ id: string }>(
      `/training/workouts/${activeWorkout.id}/sets`,
      {
        exerciseId: selectedExerciseId,
        setNumber,
        reps: reps ? Number(reps) : undefined,
        weight: weight ? Number(weight) : undefined,
        notes: getFormString(form, "notes")
      }
    );

    setLoggedSets((items) => [
      {
        id: set.id,
        exerciseId: selectedExerciseId,
        exerciseName,
        setNumber,
        reps: reps ? Number(reps) : null,
        weight: weight ? Number(weight) : null
      },
      ...items
    ]);
    event.currentTarget.reset();
  }

  async function finishWorkout(): Promise<void> {
    if (!activeWorkout) return;

    await studentApiClient.patch(`/training/workouts/${activeWorkout.id}/complete`, {});
    setActiveWorkout(null);
    setLoggedSets([]);
  }

  return (
    <section className="student-portal-page">
      <div className="surface-hero">
        <p className="section-kicker">Rutina</p>
        <h1>{assignment ? assignment.routine.name : "Tu rutina"}</h1>
        <p className="section-copy">
          {assignment
            ? "Estos son los ejercicios de tu rutina asignada. Iniciá tu entrenamiento cuando estés listo."
            : "Todavia no tenes una rutina asignada."}
        </p>
      </div>

      {loading ? (
        <p className="muted">Cargando tu rutina...</p>
      ) : !assignment ? (
        <EmptyState title="Hablá con tu entrenador para que te asigne una rutina." />
      ) : (
        <>
          <section className="glass-panel">
            <div className="panel-header">
              <h2>Ejercicios</h2>
              <Badge>{assignment.status}</Badge>
            </div>
            {version?.exercises.length ? (
              <ul className="timeline">
                {version.exercises.map((item) => (
                  <li key={item.id}>
                    <strong>{item.exercise.name}</strong>
                    <span className="muted">
                      {item.sets ? `${item.sets} series` : "Series libres"}
                      {item.reps ? ` x ${item.reps} reps` : ""}
                      {item.restSeconds ? ` - descanso ${item.restSeconds}s` : ""}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">Esta rutina todavia no tiene ejercicios cargados.</p>
            )}
          </section>

          {!activeWorkout ? (
            <div className="form-actions">
              <button type="button" onClick={() => void startWorkout()}>
                Iniciar entrenamiento
              </button>
            </div>
          ) : (
            <>
              <section className="glass-panel">
                <div className="panel-header">
                  <h2>Entrenamiento en curso</h2>
                  <button type="button" onClick={() => void finishWorkout()}>
                    Finalizar
                  </button>
                </div>
                {loggedSets.length ? (
                  <ul className="timeline compact">
                    {loggedSets.map((set) => (
                      <li key={set.id}>
                        <strong>{set.exerciseName}</strong>
                        <span className="muted">
                          Serie {set.setNumber}
                          {set.reps ? ` - ${set.reps} reps` : ""}
                          {set.weight ? ` - ${set.weight} kg` : ""}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="muted">Todavia no registraste series en este entrenamiento.</p>
                )}
              </section>

              <details className="quick-form" open>
                <summary>Registrar serie</summary>
                <form className="form-grid" onSubmit={(event) => void logSet(event)}>
                  <Select
                    label="Ejercicio"
                    name="exerciseId"
                    value={selectedExerciseId}
                    onChange={(event) => setSelectedExerciseId(event.target.value)}
                    options={
                      version?.exercises.map((item) => ({
                        label: item.exercise.name,
                        value: item.exercise.id
                      })) ?? []
                    }
                  />
                  {selectedExerciseId ? (
                    <p className="muted wide">
                      Vas a registrar la serie{" "}
                      <strong>{nextSetNumberFor(selectedExerciseId)}</strong> de este ejercicio.
                    </p>
                  ) : null}
                  <Input label="Reps" name="reps" type="number" />
                  <Input label="Peso (kg)" name="weight" type="number" />
                  <Input label="Notas" name="notes" />
                  <div className="form-actions">
                    <button type="submit">Registrar serie</button>
                  </div>
                </form>
              </details>
            </>
          )}
        </>
      )}
    </section>
  );
}
