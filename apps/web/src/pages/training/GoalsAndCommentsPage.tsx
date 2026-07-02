import type { FormEvent } from "react";

import { useStudentAuth } from "../../features/student/StudentAuthProvider";
import { Input } from "../../shared/components/Input";
import { Select } from "../../shared/components/Select";
import { getFormString } from "../../shared/forms/form-data";
import { studentApiClient } from "../../shared/http/http-client";

export function GoalsAndCommentsPage(): React.ReactElement {
  const { student } = useStudentAuth();

  async function goal(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!student) return;

    const form = new FormData(event.currentTarget);
    await studentApiClient.post("/training/goals", {
      organizationId: student.organizationId,
      studentId: student.id,
      type: getFormString(form, "type"),
      title: getFormString(form, "title"),
      target: getFormString(form, "target")
    });
    event.currentTarget.reset();
  }

  async function comment(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!student) return;

    const form = new FormData(event.currentTarget);
    await studentApiClient.post("/training/comments", {
      organizationId: student.organizationId,
      studentId: student.id,
      workoutSessionId: getFormString(form, "workoutSessionId"),
      authorType: "STUDENT",
      message: getFormString(form, "message")
    });
    event.currentTarget.reset();
  }

  return (
    <section className="student-portal-page">
      <div className="surface-hero">
        <p className="section-kicker">Objetivos</p>
        <h1>Objetivos y comentarios</h1>
        <p className="section-copy">Metas personales y comunicacion con el equipo tecnico.</p>
      </div>

      <details className="quick-form" open>
        <summary>Nuevo objetivo</summary>
        <form className="form-grid" onSubmit={(event) => void goal(event)}>
          <Select
            label="Objetivo"
            name="type"
            options={[
              { label: "Masa muscular", value: "MUSCLE_GAIN" },
              { label: "Descenso de peso", value: "WEIGHT_LOSS" },
              { label: "Preparacion deportiva", value: "SPORTS_PREPARATION" },
              { label: "Rehabilitacion", value: "REHABILITATION" },
              { label: "Rendimiento", value: "PERFORMANCE" },
              { label: "Personalizado", value: "CUSTOM" }
            ]}
          />
          <Input label="Titulo" name="title" required />
          <Input label="Meta" name="target" />
          <div className="form-actions">
            <button type="submit">Crear objetivo</button>
          </div>
        </form>
      </details>

      <details className="quick-form">
        <summary>Enviar comentario</summary>
        <form className="form-grid" onSubmit={(event) => void comment(event)}>
          <Input label="Workout ID" name="workoutSessionId" />
          <Input label="Mensaje" name="message" required />
          <div className="form-actions">
            <button type="submit">Enviar comentario</button>
          </div>
        </form>
      </details>
    </section>
  );
}
