import { Link } from "react-router-dom";

import { useAuth } from "../features/auth/AuthProvider";

export function ProfilePage(): React.ReactElement {
  const auth = useAuth();

  return (
    <section className="page-surface compact">
      <h1>Perfil</h1>
      {auth.user ? (
        <>
          <dl className="detail-list">
            <dt>Nombre</dt>
            <dd>
              {auth.user.firstName} {auth.user.lastName}
            </dd>
            <dt>Email</dt>
            <dd>{auth.user.email}</dd>
            <dt>Estado</dt>
            <dd>{auth.user.status}</dd>
          </dl>
          <div className="form-actions">
            <Link className="button-link secondary" to="/change-password">
              Cambiar contrasena
            </Link>
          </div>
        </>
      ) : (
        <p className="muted">Iniciá sesión para ver tu perfil.</p>
      )}
    </section>
  );
}
