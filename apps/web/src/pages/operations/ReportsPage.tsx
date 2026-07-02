import { useEffect, useState } from "react";

import { apiClient } from "../../shared/http/http-client";
import { useCurrentOrganization } from "./use-current-organization";

type Reports = {
  activeStudents: number;
  inactiveStudents: number;
  activeMemberships: number;
  expiredMemberships: number;
  attendances: number;
};

const reportLabels: Record<keyof Reports, string> = {
  activeStudents: "Alumnos activos",
  inactiveStudents: "Alumnos inactivos",
  activeMemberships: "Membresias activas",
  expiredMemberships: "Membresias vencidas",
  attendances: "Asistencias"
};

export function ReportsPage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const [reports, setReports] = useState<Reports | null>(null);

  useEffect(() => {
    if (!organization) return;

    void apiClient
      .get<Reports>(`/operations/reports?organizationId=${organization.id}`)
      .then(setReports);
  }, [organization]);

  return (
    <section className="page-surface">
      <div className="surface-hero">
        <p className="section-kicker">Inteligencia operativa</p>
        <div className="page-header">
          <div>
            <h1>Reportes basicos</h1>
            <p className="section-copy">
              Indicadores centrales devueltos por el backend de operaciones.
            </p>
          </div>
        </div>
      </div>

      {reports ? (
        <>
          <div className="kpi-grid">
            {(Object.entries(reports) as Array<[keyof Reports, number]>).map(([key, value]) => (
              <article className="kpi-card" key={key}>
                <div className="kpi-card__top">
                  <span className="kpi-icon material-symbols-outlined">query_stats</span>
                  <span className="kpi-trend">Backend</span>
                </div>
                <div>
                  <p className="kpi-label">{reportLabels[key]}</p>
                  <p className="kpi-value">{value}</p>
                </div>
              </article>
            ))}
          </div>

          <section className="glass-panel">
            <div className="panel-header">
              <h2>Cobertura del reporte</h2>
              <span className="chip active">{organization?.name ?? "Organizacion"}</span>
            </div>
            <dl className="detail-list">
              {(Object.entries(reports) as Array<[keyof Reports, number]>).map(([key, value]) => (
                <div key={key}>
                  <dt>{reportLabels[key]}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </>
      ) : (
        <section className="glass-panel">
          <p className="muted">Todavia no hay datos de reporte disponibles.</p>
        </section>
      )}
    </section>
  );
}
