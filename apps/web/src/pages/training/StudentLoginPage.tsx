import type { FormEvent } from "react";
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

import { useStudentAuth } from "../../features/student/StudentAuthProvider";
import { getFormString } from "../../shared/forms/form-data";

export function StudentLoginPage(): React.ReactElement {
  const auth = useStudentAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    try {
      setError(null);
      setLoading(true);
      await auth.login(getFormString(form, "email"), getFormString(form, "password"));
      void navigate("/student");
    } catch {
      setError("No pudimos iniciar sesion con esos datos. Verifica tu email y contraseña.");
    } finally {
      setLoading(false);
    }
  }

  if (auth.status === "authenticated") {
    return <Navigate replace to="/student" />;
  }

  return (
    <section className="student-login-screen">
      <div className="student-login-brand">
        <div className="student-login-brand-mark">
          <span className="material-symbols-outlined">exercise</span>
          Lifty
        </div>
        <div>
          <h1>Portal del alumno</h1>
          <p className="section-copy">
            Acceso privado a tu rutina, progreso, historial y comunicacion con el equipo.
          </p>
        </div>
      </div>

      <form className="student-login-card" onSubmit={(event) => void handleSubmit(event)}>
        <label>
          Email
          <input
            autoComplete="email"
            name="email"
            placeholder="tu@email.com"
            required
            type="email"
          />
        </label>
        <label>
          Contraseña
          <input
            autoComplete="current-password"
            name="password"
            placeholder="••••••••"
            required
            type="password"
          />
        </label>
        {error ? <p className="student-login-error">{error}</p> : null}
        <button disabled={loading} type="submit">
          {loading ? "Ingresando..." : "Entrar"}
        </button>
      </form>
    </section>
  );
}
