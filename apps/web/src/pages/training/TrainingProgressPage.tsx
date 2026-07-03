import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { useStudentAuth } from "../../features/student/StudentAuthProvider";
import { Card } from "../../shared/components/Card";
import { Input } from "../../shared/components/Input";
import { getFormString } from "../../shared/forms/form-data";
import { studentApiClient } from "../../shared/http/http-client";

type BodyMetric = {
  id: string;
  bodyWeight?: number | null;
  measurements?: string | null;
  recordedAt: string;
};

type Progress = {
  completedWorkouts: number;
  totalVolume: number;
  setsLogged: number;
  metrics: BodyMetric[];
};

export function TrainingProgressPage(): React.ReactElement {
  const { student } = useStudentAuth();
  const [progress, setProgress] = useState<Progress | null>(null);

  useEffect(() => {
    if (!student) return;

    void studentApiClient
      .get<Progress>(
        `/training/progress?organizationId=${student.organizationId}&studentId=${student.id}`
      )
      .then(setProgress)
      .catch(() => setProgress(null));
  }, [student]);

  async function addMetric(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!student) return;

    const form = new FormData(event.currentTarget);
    const bodyWeight = getFormString(form, "bodyWeight");

    await studentApiClient.post("/training/body-metrics", {
      organizationId: student.organizationId,
      studentId: student.id,
      bodyWeight: bodyWeight ? Number(bodyWeight) : undefined,
      measurements: getFormString(form, "measurements")
    });

    const updated = await studentApiClient.get<Progress>(
      `/training/progress?organizationId=${student.organizationId}&studentId=${student.id}`
    );
    setProgress(updated);
    event.currentTarget.reset();
  }

  return (
    <section className="student-portal-page">
      <div className="surface-hero">
        <p className="section-kicker">Progreso</p>
        <h1>Tu evolucion</h1>
        <p className="section-copy">Resumen personal de entrenamientos, volumen y series.</p>
      </div>

      <div className="metric-grid">
        <Card>
          <span>Entrenamientos completados</span>
          <strong>{progress?.completedWorkouts ?? 0}</strong>
        </Card>
        <Card>
          <span>Volumen total</span>
          <strong>{progress?.totalVolume ?? 0}</strong>
        </Card>
        <Card>
          <span>Series registradas</span>
          <strong>{progress?.setsLogged ?? 0}</strong>
        </Card>
      </div>

      <section className="glass-panel">
        <div className="panel-header">
          <h2>Peso y medidas</h2>
          <span className="chip active">{progress?.metrics.length ?? 0} registros</span>
        </div>
        {progress?.metrics.length ? (
          <ul className="timeline compact">
            {progress.metrics.slice(0, 6).map((metric) => (
              <li key={metric.id}>
                <strong>{metric.bodyWeight ? `${metric.bodyWeight} kg` : "Sin peso"}</strong>
                <span className="muted">
                  {metric.measurements ?? "Sin medidas"} -{" "}
                  {new Date(metric.recordedAt).toLocaleDateString()}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">Todavia no cargaste peso ni medidas.</p>
        )}
      </section>

      <details className="quick-form" open>
        <summary>Cargar peso y medidas</summary>
        <form className="form-grid" onSubmit={(event) => void addMetric(event)}>
          <Input label="Peso corporal (kg)" name="bodyWeight" type="number" />
          <Input label="Medidas / notas" name="measurements" />
          <div className="form-actions">
            <button type="submit">Guardar progreso</button>
          </div>
        </form>
      </details>
    </section>
  );
}
