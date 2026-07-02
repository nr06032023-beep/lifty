import type { FormEvent } from "react";
import { useEffect, useMemo, useState } from "react";

import { useStudentAuth } from "../../features/student/StudentAuthProvider";
import { Input } from "../../shared/components/Input";
import { Table } from "../../shared/components/Table";
import { getFormString } from "../../shared/forms/form-data";
import { studentApiClient } from "../../shared/http/http-client";
import type { Workout } from "./training-types";

export function WorkoutLogPage(): React.ReactElement {
  const { student } = useStudentAuth();
  const [workouts, setWorkouts] = useState<Workout[]>([]);

  useEffect(() => {
    if (!student) return;

    void studentApiClient
      .get<Workout[]>(
        `/training/workouts?organizationId=${student.organizationId}&studentId=${student.id}`
      )
      .then(setWorkouts)
      .catch(() => setWorkouts([]));
  }, [student]);

  const completedCount = workouts.filter((workout) => workout.status === "COMPLETED").length;
  const totalSets = useMemo(
    () => workouts.reduce((total, workout) => total + (workout.sets?.length ?? 0), 0),
    [workouts]
  );

  async function create(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!student) return;

    const form = new FormData(event.currentTarget);
    const workout = await studentApiClient.post<Workout>("/training/workouts", {
      organizationId: student.organizationId,
      studentId: student.id,
      routineAssignmentId: getFormString(form, "routineAssignmentId"),
      notes: getFormString(form, "notes")
    });

    setWorkouts((items) => [workout, ...items]);
    event.currentTarget.reset();
  }

  async function addSet(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    await studentApiClient.post(`/training/workouts/${getFormString(form, "workoutId")}/sets`, {
      exerciseId: getFormString(form, "exerciseId"),
      setNumber: Number(getFormString(form, "setNumber")),
      reps: Number(getFormString(form, "reps")),
      weight: Number(getFormString(form, "weight")),
      timeSeconds: Number(getFormString(form, "timeSeconds")),
      distanceMeters: Number(getFormString(form, "distanceMeters")),
      rpe: Number(getFormString(form, "rpe")),
      notes: getFormString(form, "notes")
    });

    event.currentTarget.reset();
  }

  return (
    <section className="student-portal-page">
      <div className="surface-hero">
        <p className="section-kicker">Workout log</p>
        <div className="page-header">
          <div>
            <h1>Registro de entrenamientos</h1>
            <p className="section-copy">
              Inicio de sesiones, carga de series y trazabilidad del trabajo realizado.
            </p>
          </div>
        </div>
      </div>

      <div className="kpi-grid">
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">fitness_center</span>
            <span className="kpi-trend">Sesiones</span>
          </div>
          <div>
            <p className="kpi-label">Entrenamientos</p>
            <p className="kpi-value">{workouts.length}</p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">check_circle</span>
            <span className="kpi-trend">Estado</span>
          </div>
          <div>
            <p className="kpi-label">Completados</p>
            <p className="kpi-value">{completedCount}</p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">format_list_numbered</span>
            <span className="kpi-trend">Carga</span>
          </div>
          <div>
            <p className="kpi-label">Series cargadas</p>
            <p className="kpi-value">{totalSets}</p>
          </div>
        </article>
      </div>

      <section className="table-panel">
        <div className="data-toolbar">
          <span className="chip active">{workouts.length} registros</span>
          <span className="muted">Sesiones reales del modulo training.</span>
        </div>
        <Table columns={["Workout", "Estado", "Inicio", "Series"]}>
          {workouts.map((workout) => (
            <tr key={workout.id}>
              <td>{workout.id}</td>
              <td>
                <span className="badge">{workout.status}</span>
              </td>
              <td>{workout.startedAt ? new Date(workout.startedAt).toLocaleString() : "-"}</td>
              <td>{workout.sets?.length ?? 0}</td>
            </tr>
          ))}
        </Table>
      </section>

      <details className="quick-form">
        <summary>Iniciar entrenamiento</summary>
        <form className="form-grid" onSubmit={(event) => void create(event)}>
          <Input label="Asignacion ID" name="routineAssignmentId" />
          <Input label="Observaciones" name="notes" />
          <div className="form-actions">
            <button type="submit">Iniciar entrenamiento</button>
          </div>
        </form>
      </details>

      <details className="quick-form">
        <summary>Registrar serie</summary>
        <form className="form-grid" onSubmit={(event) => void addSet(event)}>
          <Input label="Workout ID" name="workoutId" required />
          <Input label="Ejercicio ID" name="exerciseId" required />
          <Input label="Set" name="setNumber" type="number" required />
          <Input label="Reps" name="reps" type="number" />
          <Input label="Peso" name="weight" type="number" />
          <Input label="Tiempo" name="timeSeconds" type="number" />
          <Input label="Distancia" name="distanceMeters" type="number" />
          <Input label="RPE" name="rpe" type="number" />
          <Input label="Notas" name="notes" />
          <div className="form-actions">
            <button type="submit">Registrar serie</button>
          </div>
        </form>
      </details>
    </section>
  );
}
