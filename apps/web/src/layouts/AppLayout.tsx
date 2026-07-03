import { Navigate, NavLink, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "../features/auth/AuthProvider";

const navGroups = [
  {
    label: "Trabajo diario",
    items: [
      { icon: "dashboard", label: "Dashboard", to: "/" },
      { icon: "group", label: "Alumnos", to: "/students" },
      { icon: "payments", label: "Membresias", to: "/memberships" },
      { icon: "how_to_reg", label: "Asistencia", to: "/attendance" },
      { icon: "calendar_month", label: "Agenda", to: "/agenda" },
      { icon: "insights", label: "Reportes", to: "/reports" }
    ]
  },
  {
    label: "Entrenamiento",
    items: [
      { icon: "exercise", label: "Rutinas", to: "/routines" },
      { icon: "assignment", label: "Asignaciones", to: "/routine-assignments" },
      { icon: "fitness_center", label: "Ejercicios", to: "/exercises" },
      { icon: "supervisor_account", label: "Panel entrenador", to: "/trainer-panel" }
    ]
  },
  {
    label: "Experiencia",
    items: [
      { icon: "event_available", label: "Reservas", to: "/bookings" },
      { icon: "monitoring", label: "Evaluaciones", to: "/assessments" },
      { icon: "nutrition", label: "Nutricion", to: "/nutrition" },
      { icon: "folder", label: "Archivos", to: "/files" }
    ]
  }
];

const settingsGroups = [
  {
    label: "Gimnasio",
    items: [
      { icon: "settings", label: "Configuracion general", to: "/organizations/settings" },
      { icon: "storefront", label: "Sucursales", to: "/branches" },
      { icon: "sell", label: "Planes", to: "/plans" },
      { icon: "fitness_center", label: "Entrenadores", to: "/trainers" },
      { icon: "tune", label: "Ajustes comerciales", to: "/business-settings" },
      { icon: "notifications", label: "Notificaciones", to: "/notifications" }
    ]
  },
  {
    label: "Seguridad",
    items: [
      { icon: "apartment", label: "Organizaciones", to: "/organizations" },
      { icon: "manage_accounts", label: "Usuarios", to: "/users" },
      { icon: "admin_panel_settings", label: "Roles", to: "/roles" },
      { icon: "account_circle", label: "Perfil", to: "/profile" }
    ]
  },
  {
    label: "Plataforma",
    items: [
      { icon: "language", label: "Sitio comercial", to: "/site" },
      { icon: "credit_card", label: "Suscripciones", to: "/subscriptions" },
      { icon: "rocket_launch", label: "Onboarding", to: "/onboarding" },
      { icon: "help", label: "Ayuda", to: "/help-center" },
      { icon: "query_stats", label: "Reportes adv.", to: "/advanced-reports" },
      { icon: "auto_awesome", label: "IA", to: "/ai-assistant" },
      { icon: "conversion_path", label: "Automatizaciones", to: "/automations" },
      { icon: "hub", label: "Integraciones", to: "/integrations" },
      { icon: "shield_person", label: "SaaS Admin", to: "/saas-admin" },
      { icon: "analytics", label: "Observabilidad", to: "/operation" },
      { icon: "new_releases", label: "Lanzamiento", to: "/release" }
    ]
  }
];

const mobileNavItems = [
  { label: "Inicio", to: "/" },
  { label: "Alumnos", to: "/students" },
  { label: "Agenda", to: "/agenda" },
  { label: "Mas", to: "/organizations/settings" }
];

export function AppLayout(): React.ReactElement {
  const auth = useAuth();
  const location = useLocation();
  const displayName = auth.user ? `${auth.user.firstName} ${auth.user.lastName}` : "Lifty";
  const initials = auth.user
    ? `${auth.user.firstName.at(0) ?? ""}${auth.user.lastName.at(0) ?? ""}`.toUpperCase()
    : "LI";
  const isSettingsActive = settingsGroups.some((group) =>
    group.items.some((item) => item.to === location.pathname)
  );
  const visibleNavGroups =
    auth.user?.accountType === "TRAINER"
      ? [
          {
            label: "Entrenador",
            items: [
              { icon: "dashboard", label: "Inicio", to: "/trainer" },
              { icon: "supervisor_account", label: "Panel entrenador", to: "/trainer-panel" },
              { icon: "exercise", label: "Rutinas", to: "/routines" },
              { icon: "assignment", label: "Asignaciones", to: "/routine-assignments" },
              { icon: "fitness_center", label: "Ejercicios", to: "/exercises" }
            ]
          }
        ]
      : navGroups;
  const visibleSettingsGroups =
    auth.user?.accountType === "TRAINER"
      ? [
          {
            label: "Cuenta",
            items: [{ icon: "account_circle", label: "Perfil", to: "/profile" }]
          }
        ]
      : settingsGroups;
  const visibleMobileNavItems =
    auth.user?.accountType === "TRAINER"
      ? [
          { label: "Inicio", to: "/trainer" },
          { label: "Panel", to: "/trainer-panel" },
          { label: "Rutinas", to: "/routines" },
          { label: "Mas", to: "/profile" }
        ]
      : mobileNavItems;

  if (auth.user?.accountType === "STUDENT") {
    return <Navigate replace to="/student" />;
  }

  if (auth.user?.accountType === "TRAINER" && !isTrainerPath(location.pathname)) {
    return <Navigate replace to="/trainer" />;
  }

  if (auth.user?.accountType === "ADMIN" && isSuperAdminPath(location.pathname)) {
    return <Navigate replace to="/" />;
  }

  return (
    <div className="app-frame">
      <aside className="sidebar">
        <div className="brand-lockup">
          <div className="brand-mark">
            <span className="material-symbols-outlined">fitness_center</span>
            <strong>Lifty</strong>
          </div>
          <span>Sistema operativo del gimnasio</span>
        </div>
        <nav aria-label="Primary navigation">
          {visibleNavGroups.map((group) => (
            <section className="nav-group" key={group.label}>
              <h2>{group.label}</h2>
              {group.items.map((item) => (
                <NavLink end={item.to === "/"} key={item.to} to={item.to}>
                  <span className="material-symbols-outlined">{item.icon}</span>
                  {item.label}
                </NavLink>
              ))}
            </section>
          ))}
          <details className="nav-disclosure" open={isSettingsActive}>
            <summary>Configuracion</summary>
            {visibleSettingsGroups.map((group) => (
              <section className="nav-group nav-group--nested" key={group.label}>
                <h2>{group.label}</h2>
                {group.items.map((item) => (
                  <NavLink end={item.to === "/"} key={item.to} to={item.to}>
                    <span className="material-symbols-outlined">{item.icon}</span>
                    {item.label}
                  </NavLink>
                ))}
              </section>
            ))}
          </details>
        </nav>
      </aside>
      <div className="app-shell">
        <header className="app-shell__header">
          <div className="top-search">
            <span className="material-symbols-outlined">search</span>
            <input placeholder="Buscar alumnos, planes o entrenadores..." type="search" />
          </div>
          <div className="header-actions">
            <NavLink
              aria-label="Notificaciones"
              className="icon-button top-icon"
              to="/notifications"
            >
              <span className="material-symbols-outlined">notifications</span>
              <span className="notification-dot" />
            </NavLink>
            <NavLink aria-label="Ayuda" className="icon-button top-icon" to="/help-center">
              <span className="material-symbols-outlined">help_outline</span>
            </NavLink>
            <div className="profile-chip" aria-label="Perfil actual">
              <div>
                <strong>{displayName}</strong>
                <span>{auth.user?.accountType ?? "Workspace"}</span>
              </div>
              <div className="profile-avatar">{initials}</div>
            </div>
            {auth.status === "authenticated" ? (
              <button
                aria-label="Salir"
                className="icon-button top-icon"
                type="button"
                onClick={() => void auth.logout()}
              >
                <span className="material-symbols-outlined">logout</span>
              </button>
            ) : null}
          </div>
        </header>
        <main className="app-shell__main">
          <Outlet />
        </main>
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {visibleMobileNavItems.map((item) => (
            <NavLink key={item.to} to={item.to}>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}

function isTrainerPath(pathname: string): boolean {
  return [
    "/trainer",
    "/trainer-panel",
    "/routines",
    "/routine-assignments",
    "/exercises",
    "/profile",
    "/notifications",
    "/help-center"
  ].some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

function isSuperAdminPath(pathname: string): boolean {
  return [
    "/superadmin",
    "/saas-admin",
    "/subscriptions",
    "/integrations",
    "/operation",
    "/advanced-reports",
    "/ai-assistant",
    "/automations"
  ].some((path) => pathname === path || pathname.startsWith(`${path}/`));
}
