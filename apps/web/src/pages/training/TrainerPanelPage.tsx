import { useEffect, useState } from "react";
import { Card } from "../../shared/components/Card";
import { useCurrentOrganization } from "../operations/use-current-organization";
import { apiClient } from "../../shared/http/http-client";

type Panel = {
  trainedToday: number;
  inactiveStudents: number;
  students: Array<{ id: string; firstName: string; lastName: string }>;
  goals: Array<{ id: string; title: string }>;
};

export function TrainerPanelPage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const [panel, setPanel] = useState<Panel | null>(null);
  useEffect(() => {
    if (organization)
      void apiClient
        .get<Panel>(`/training/trainer-panel?organizationId=${organization.id}`)
        .then(setPanel);
  }, [organization]);
  return (
    <section className="page-surface">
      <h1>Panel del entrenador</h1>
      <div className="metric-grid">
        <Card>
          <span>Entrenaron hoy</span>
          <strong>{panel?.trainedToday ?? 0}</strong>
        </Card>
        <Card>
          <span>Alumnos inactivos</span>
          <strong>{panel?.inactiveStudents ?? 0}</strong>
        </Card>
        <Card>
          <span>Alumnos visibles</span>
          <strong>{panel?.students.length ?? 0}</strong>
        </Card>
        <Card>
          <span>Objetivos abiertos</span>
          <strong>{panel?.goals.length ?? 0}</strong>
        </Card>
      </div>
    </section>
  );
}
