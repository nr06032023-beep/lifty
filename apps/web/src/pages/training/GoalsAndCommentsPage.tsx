import type { FormEvent } from "react";
import { useEffect, useState } from "react";

import { useStudentAuth } from "../../features/student/StudentAuthProvider";
import { Badge } from "../../shared/components/Badge";
import { EmptyState } from "../../shared/components/EmptyState";
import { Input } from "../../shared/components/Input";
import { Select } from "../../shared/components/Select";
import { getFormString } from "../../shared/forms/form-data";
import { studentApiClient } from "../../shared/http/http-client";
import type { FitnessGoal, PagedResult, TrainingComment } from "./training-types";
import { unwrapPaged } from "./training-types";

const GOAL_TYPE_OPTIONS = [
  { label: "Masa muscular", value: "MUSCLE_GAIN" },
  { label: "Descenso de peso", value: "WEIGHT_LOSS" },
  { label: "Preparacion deportiva", value: "SPORTS_PREPARATION" },
  { label: "Rehabilitacion", value: "REHABILITATION" },
  { label: "Rendimiento", value: "PERFORMANCE" },
  { label: "Personalizado", value: "CUSTOM" }
];

const GOAL_TYPE_LABELS: Record<string, string> = Object.fromEntries(
  GOAL_TYPE_OPTIONS.map((option) => [option.value, option.label])
);

const GOAL_STATUS_LABELS: Record<string, string> = {
  ACTIVE: "En curso",
  COMPLETED: "Cumplido",
  ARCHIVED: "Archivado"
};

function formatWhen(iso: string): string {
  return new Date(iso).toLocaleDateString("es-AR", { day: "numeric", month: "short" });
}

export function GoalsAndCommentsPage(): React.ReactElement {
  const { student } = useStudentAuth();
  const [goals, setGoals] = useState<FitnessGoal[]>([]);
  const [comments, setComments] = useState<TrainingComment[]>([]);
  const [loading, setLoading] = useState(true);

  async function refresh(): Promise<void> {
    if (!student) return;

    const [goalsResponse, commentsResponse] = await Promise.all([
      studentApiClient.get<PagedResult<FitnessGoal> | FitnessGoal[]>(
        `/training/goals?organizationId=${student.organizationId}&studentId=${student.id}&limit=20`
      ),
      studentApiClient.get<PagedResult<TrainingComment> | TrainingComment[]>(
        `/training/comments?organizationId=${student.organizationId}&studentId=${student.id}&limit=20`
      )
    ]);

    setGoals(unwrapPaged(goalsResponse));
    setComments(
      unwrapPaged(commentsResponse)
        .slice()
        .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    );
  }

  useEffect(() => {
    if (!student) return;

    setLoading(true);
    void refresh().finally(() => setLoading(false));
  }, [student]);

  async function createGoal(event: FormEvent<HTMLFormElement>): Promise<void> {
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
    await refresh();
  }

  async function sendComment(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!student) return;

    const form = new FormData(event.currentTarget);
    const message = getFormString(form, "message");
    if (!message) return;

    await studentApiClient.post("/training/comments", {
      organizationId: student.organizationId,
      studentId: student.id,
      authorType: "STUDENT",
      message
    });
    event.currentTarget.reset();
    await refresh();
  }

  return (
    <section className="student-portal-page">
      <div className="surface-hero">
        <p className="section-kicker">Objetivos</p>
        <h1>Objetivos y mensajes</h1>
        <p className="section-copy">Tus metas personales y la comunicacion con tu entrenador.</p>
      </div>

      <section className="glass-panel">
        <div className="panel-header">
          <h2>Tus objetivos</h2>
          <span className="chip active">{goals.length}</span>
        </div>
        {loading ? (
          <p className="muted">Cargando objetivos...</p>
        ) : goals.length ? (
          <ul className="timeline">
            {goals.map((goal) => (
              <li key={goal.id}>
                <div className="row-between">
                  <strong>{goal.title}</strong>
                  <Badge>{GOAL_STATUS_LABELS[goal.status] ?? goal.status}</Badge>
                </div>
                <span className="muted">
                  {GOAL_TYPE_LABELS[goal.type] ?? goal.type}
                  {goal.target ? ` - Meta: ${goal.target}` : ""}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="Todavia no cargaste ningun objetivo." />
        )}

        <details className="quick-form">
          <summary>Nuevo objetivo</summary>
          <form className="form-grid" onSubmit={(event) => void createGoal(event)}>
            <Select label="Objetivo" name="type" options={GOAL_TYPE_OPTIONS} />
            <Input label="Titulo" name="title" required />
            <Input label="Meta" name="target" placeholder="Ej: bajar 3kg, correr 5km" />
            <div className="form-actions">
              <button type="submit">Crear objetivo</button>
            </div>
          </form>
        </details>
      </section>

      <section className="glass-panel">
        <div className="panel-header">
          <h2>Mensajes con tu entrenador</h2>
          <span className="chip active">{comments.length}</span>
        </div>
        {loading ? (
          <p className="muted">Cargando mensajes...</p>
        ) : comments.length ? (
          <ul className="timeline compact">
            {comments.map((comment) => (
              <li key={comment.id}>
                <div className="row-between">
                  <strong>{comment.authorType === "STUDENT" ? "Vos" : "Tu entrenador"}</strong>
                  <span className="muted">{formatWhen(comment.createdAt)}</span>
                </div>
                <span className="muted">{comment.message}</span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="Todavia no hay mensajes con tu entrenador." />
        )}

        <form className="form-grid" onSubmit={(event) => void sendComment(event)}>
          <Input label="Mensaje" name="message" required placeholder="Escribi tu mensaje..." />
          <div className="form-actions">
            <button type="submit">Enviar</button>
          </div>
        </form>
      </section>
    </section>
  );
}
