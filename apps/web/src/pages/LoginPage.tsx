import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { getAccountHomePath, useAuth } from "../features/auth/AuthProvider";
import { getFormString } from "../shared/forms/form-data";

const loginValueCards = [
  {
    icon: "group",
    title: "Miembros",
    text: "Gestiona alumnos, altas, membresias y actividad desde un solo sistema."
  },
  {
    icon: "fitness_center",
    title: "Entrenamiento",
    text: "Organiza rutinas, cargas, reps, progreso y seguimiento tecnico."
  },
  {
    icon: "payments",
    title: "Operacion",
    text: "Controla pagos, asistencia, agenda y reportes con datos claros."
  }
];

export function LoginPage(): React.ReactElement {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (auth.user) {
      void navigate(getAccountHomePath(auth.user), { replace: true });
    }
  }, [auth.user, navigate]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    try {
      setError(null);
      const user = await auth.login(getFormString(form, "email"), getFormString(form, "password"));
      const from = getRedirectPath(location.state, getAccountHomePath(user));

      void navigate(user.accountType === "STUDENT" ? "/student" : from, { replace: true });
    } catch {
      setError("No pudimos iniciar sesion con esos datos.");
    }
  }

  return (
    <section className="login-screen">
      <div className="login-brand-panel">
        <div className="brand-mark">
          <span className="material-symbols-outlined">fitness_center</span>
          <strong>Lifty</strong>
        </div>
        <div>
          <h1>
            Eleva tu <span>gimnasio</span> al siguiente nivel.
          </h1>
          <p>
            Gestiona miembros, entrenamientos y pagos con la plataforma mas potente del mercado
            fitness.
          </p>
        </div>
        <div className="login-value-row">
          {loginValueCards.map((card) => (
            <article key={card.title}>
              <span className="material-symbols-outlined">{card.icon}</span>
              <strong>{card.title}</strong>
              <small>{card.text}</small>
            </article>
          ))}
        </div>
      </div>

      <div className="login-form-wrap">
        <form className="login-card" onSubmit={(event) => void handleSubmit(event)}>
          <h2 className="section-kicker">Acceso privado</h2>
          <label>
            Email
            <input name="email" placeholder="tu@email.com" type="email" required />
          </label>
          <label>
            Contrasena
            <span className="password-field">
              <input
                name="password"
                placeholder="********"
                type={showPassword ? "text" : "password"}
                required
              />
              <button
                aria-label={showPassword ? "Ocultar contrasena" : "Mostrar contrasena"}
                className="icon-button"
                type="button"
                onClick={() => setShowPassword((value) => !value)}
              >
                <span className="material-symbols-outlined">
                  {showPassword ? "visibility_off" : "visibility"}
                </span>
              </button>
            </span>
          </label>
          {error ? <p className="form-error">{error}</p> : null}
          <button type="submit">Iniciar sesion</button>
          <div className="login-card__links">
            <Link to="/recover-password">Olvidaste tu clave?</Link>
          </div>
        </form>
      </div>
    </section>
  );
}

function getRedirectPath(state: unknown, fallback: string): string {
  if (!state || typeof state !== "object" || !("from" in state)) return fallback;

  const from = (state as { from?: unknown }).from;
  return typeof from === "string" ? from : fallback;
}
