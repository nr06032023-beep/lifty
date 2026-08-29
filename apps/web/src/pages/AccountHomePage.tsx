import { Link, Navigate } from "react-router-dom";

import { useAuth } from "../features/auth/AuthProvider";
import { DashboardPage } from "./DashboardPage";

export function AccountHomePage(): React.ReactElement {
  const { user } = useAuth();

  if (!user) return <Navigate replace to="/login" />;
  if (user.accountType === "STUDENT") return <Navigate replace to="/student" />;
  if (user.accountType === "TRAINER") return <Navigate replace to="/trainer" />;
  if (user.accountType === "SUPER_ADMIN") return <SuperAdminHomePage />;

  return <DashboardPage />;
}

export function SuperAdminHomePage(): React.ReactElement {
  return (
    <section className="page-surface">
      <div className="surface-hero">
        <p className="section-kicker">Superadmin</p>
        <div className="page-header">
          <div>
            <h1>Control SaaS</h1>
            <p className="section-copy">
              Vista global para tu cuenta: organizaciones, usuarios, roles, suscripciones,
              integraciones y operacion tecnica.
            </p>
          </div>
        </div>
      </div>

      <div className="dashboard-bento">
        <Link className="kpi-card" to="/organizations">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">apartment</span>
            <span className="kpi-trend">Global</span>
          </div>
          <div>
            <p className="kpi-label">Organizaciones</p>
            <p className="kpi-value">SaaS</p>
          </div>
        </Link>
        <Link className="kpi-card" to="/users">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">manage_accounts</span>
            <span className="kpi-trend">Acceso</span>
          </div>
          <div>
            <p className="kpi-label">Usuarios</p>
            <p className="kpi-value">IAM</p>
          </div>
        </Link>
        <Link className="kpi-card kpi-card--chart" to="/subscriptions">
          <div className="kpi-card__top">
            <div>
              <p className="kpi-label">Suscripciones</p>
              <p className="kpi-value">Ops</p>
            </div>
            <span className="material-symbols-outlined kpi-chart-icon">shield_person</span>
          </div>
          <div className="mini-bar-chart" aria-hidden="true">
            {[48, 72, 54, 88, 64, 92, 70].map((height) => (
              <span key={height} style={{ height: `${height}%` }} />
            ))}
          </div>
        </Link>
      </div>

      <div className="operational-grid">
        <section className="glass-panel">
          <div className="panel-header">
            <h2>Modulos de control</h2>
            <span className="chip active">Superadmin</span>
          </div>
          <div className="session-list">
            {[
              { label: "Roles y permisos", path: "/roles" },
              { label: "Sitio comercial", path: "/site" },
              { label: "Suscripciones", path: "/subscriptions" },
              { label: "Onboarding", path: "/onboarding" },
              { label: "Lanzamiento", path: "/release" }
            ].map((item) => (
              <Link className="session-row" key={item.path} to={item.path}>
                <span className="session-time">
                  <strong>SYS</strong>
                  <small>Admin</small>
                </span>
                <span className="session-divider" />
                <span>
                  <strong>{item.label}</strong>
                  <small>{item.path}</small>
                </span>
                <span className="material-symbols-outlined">chevron_right</span>
              </Link>
            ))}
          </div>
        </section>
        <section className="glass-panel">
          <div className="panel-header">
            <h2>Alcance</h2>
            <span className="material-symbols-outlined panel-icon">hub</span>
          </div>
          <p className="muted">
            Esta cuenta puede operar plataforma y soporte global. Los administradores de gimnasio
            quedan contenidos dentro de su organizacion.
          </p>
        </section>
      </div>
    </section>
  );
}

export function TrainerWorkspacePage(): React.ReactElement {
  const { user } = useAuth();

  return (
    <section className="page-surface">
      <div className="surface-hero">
        <p className="section-kicker">Entrenador</p>
        <div className="page-header">
          <div>
            <h1>
              {user?.trainerProfile
                ? `${user.trainerProfile.firstName} ${user.trainerProfile.lastName}`
                : "Panel entrenador"}
            </h1>
            <p className="section-copy">
              Rutinas, asignaciones, progreso y seguimiento de alumnos sin acceso a administracion
              comercial.
            </p>
          </div>
        </div>
      </div>

      <div className="dashboard-bento">
        <Link className="kpi-card" to="/trainer-panel">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">groups</span>
            <span className="kpi-trend">Alumnos</span>
          </div>
          <div>
            <p className="kpi-label">Seguimiento</p>
            <p className="kpi-value">Panel</p>
          </div>
        </Link>
        <Link className="kpi-card" to="/routines">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">exercise</span>
            <span className="kpi-trend">Crear</span>
          </div>
          <div>
            <p className="kpi-label">Rutinas</p>
            <p className="kpi-value">Build</p>
          </div>
        </Link>
        <Link className="kpi-card" to="/nutrition">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">nutrition</span>
            <span className="kpi-trend">Asignar</span>
          </div>
          <div>
            <p className="kpi-label">Planes de alimentacion</p>
            <p className="kpi-value">Plan</p>
          </div>
        </Link>
        <Link className="kpi-card" to="/exercises">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">fitness_center</span>
            <span className="kpi-trend">Base</span>
          </div>
          <div>
            <p className="kpi-label">Ejercicios</p>
            <p className="kpi-value">Lib</p>
          </div>
        </Link>
      </div>
    </section>
  );
}
