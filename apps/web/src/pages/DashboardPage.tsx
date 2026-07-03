import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { EmptyState } from "../shared/components/EmptyState";
import { Loader } from "../shared/components/Loader";
import { apiClient } from "../shared/http/http-client";
import type { Organization } from "./organizations/types";

type DashboardSummary = {
  organization: Organization;
  studentsCount: number;
  trainersCount: number;
  activeMembershipsCount: number;
  upcomingExpirationsCount: number;
  quickActions: Array<{ label: string; path: string }>;
};

type ReportsSummary = {
  activeStudents: number;
  activeMemberships: number;
  attendances: number;
};

export function DashboardPage(): React.ReactElement {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [reports, setReports] = useState<ReportsSummary | null>(null);
  const [empty, setEmpty] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    void apiClient
      .get<Organization[]>("/core/organizations")
      .then(async (organizations) => {
        const organization = organizations.at(0);
        if (!organization) {
          setEmpty(true);
          return;
        }

        const [dashboardSummary, reportsSummary] = await Promise.all([
          apiClient.get<DashboardSummary>(`/core/dashboard?organizationId=${organization.id}`),
          apiClient.get<ReportsSummary>(`/operations/reports?organizationId=${organization.id}`)
        ]);

        setSummary(dashboardSummary);
        setReports(reportsSummary);
      })
      .catch(() => setError(true));
  }, []);

  if (error) {
    return (
      <section className="page-surface">
        <div className="surface-hero">
          <p className="section-kicker">Conexion</p>
          <div className="page-header">
            <div>
              <h1>Dashboard</h1>
              <p className="section-copy">
                No pudimos conectar con el backend. La interfaz queda disponible y se completara
                cuando la API responda.
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (empty) {
    return (
      <section className="page-surface">
        <EmptyState title="Crea una organizacion para activar el dashboard." />
        <Link className="button-link" to="/organizations/new">
          Crear organizacion
        </Link>
      </section>
    );
  }

  if (!summary) {
    return <Loader />;
  }

  const activeStudents = reports?.activeStudents ?? summary.studentsCount;
  const activeMemberships = reports?.activeMemberships ?? summary.activeMembershipsCount;
  const attendances = reports?.attendances ?? 0;
  const chartBars = [42, 58, 76, 96, 68, 52, 36];

  return (
    <section className="page-surface dashboard-page">
      <div className="surface-hero">
        <p className="section-kicker">Operacion en vivo</p>
        <div className="page-header">
          <div>
            <h1>Dashboard</h1>
            <p className="section-copy">
              Estado operativo construido con datos reales de la organizacion seleccionada.
            </p>
          </div>
          <strong>{summary.organization.name}</strong>
        </div>
      </div>

      <div className="dashboard-bento">
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">group</span>
            <span className="kpi-trend">Activo</span>
          </div>
          <div>
            <p className="kpi-label">Alumnos activos</p>
            <p className="kpi-value">{activeStudents}</p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">payments</span>
            <span className="kpi-trend">Real</span>
          </div>
          <div>
            <p className="kpi-label">Membresias activas</p>
            <p className="kpi-value">{activeMemberships}</p>
          </div>
        </article>
        <article className="kpi-card kpi-card--chart">
          <div className="kpi-card__top">
            <div>
              <p className="kpi-label">Asistencia registrada</p>
              <p className="kpi-value">{attendances}</p>
            </div>
            <span className="material-symbols-outlined kpi-chart-icon">trending_up</span>
          </div>
          <div className="mini-bar-chart" aria-hidden="true">
            {chartBars.map((height) => (
              <span key={height} style={{ height: `${height}%` }} />
            ))}
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">fitness_center</span>
            <span className="kpi-trend">Staff</span>
          </div>
          <div>
            <p className="kpi-label">Entrenadores</p>
            <p className="kpi-value">{summary.trainersCount}</p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">warning</span>
            <span className="kpi-trend">7 dias</span>
          </div>
          <div>
            <p className="kpi-label">Vencimientos</p>
            <p className="kpi-value">{summary.upcomingExpirationsCount}</p>
          </div>
        </article>
      </div>

      <div className="operational-grid">
        <section className="glass-panel">
          <div className="panel-header">
            <h2>Acciones rapidas</h2>
            <span className="chip active">{summary.quickActions.length} disponibles</span>
          </div>
          {summary.quickActions.length ? (
            <div className="session-list">
              {summary.quickActions.map((action) => (
                <Link className="session-row" key={action.path} to={action.path}>
                  <span className="session-time">
                    <strong>Ahora</strong>
                    <small>Accion</small>
                  </span>
                  <span className="session-divider" />
                  <span>
                    <strong>{action.label}</strong>
                    <small>Continuar en {action.path}</small>
                  </span>
                  <span className="material-symbols-outlined">chevron_right</span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="muted">No hay acciones rapidas configuradas para esta organizacion.</p>
          )}
        </section>
        <section className="glass-panel">
          <div className="panel-header">
            <h2>Agenda operativa</h2>
            <span className="material-symbols-outlined panel-icon">calendar_month</span>
          </div>
          <ol className="timeline compact">
            <li>
              <strong>{summary.upcomingExpirationsCount} vencimientos proximos</strong>
              <span className="muted">Revisar renovaciones dentro de los proximos 7 dias.</span>
            </li>
            <li>
              <strong>{summary.trainersCount} entrenadores activos</strong>
              <span className="muted">Staff disponible para planificar rutinas y clases.</span>
            </li>
            <li>
              <strong>{attendances} ingresos registrados</strong>
              <span className="muted">Total consolidado por el backend operativo.</span>
            </li>
          </ol>
        </section>
      </div>
    </section>
  );
}
