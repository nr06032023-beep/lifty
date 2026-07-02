import { useEffect, useState } from "react";

import { useStudentAuth } from "../../features/student/StudentAuthProvider";
import { Card } from "../../shared/components/Card";
import { studentApiClient } from "../../shared/http/http-client";

type Progress = { completedWorkouts: number; totalVolume: number; setsLogged: number };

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
    </section>
  );
}
