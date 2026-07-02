import type { FormEvent } from "react";
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

import { useStudentAuth } from "../../features/student/StudentAuthProvider";
import { getFormString } from "../../shared/forms/form-data";

export function StudentLoginPage(): React.ReactElement {
  const auth = useStudentAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    try {
      setError(null);
      await auth.login(getFormString(form, "email"), getFormString(form, "password"));
      void navigate("/student");
    } catch {
      setError("No pudimos iniciar sesion con esos datos.");
    }
  }

  if (auth.status === "authenticated") {
    return <Navigate replace to="/student" />;
  }

  return (
    <section className="student-login-screen">
      <div>
        <p className="section-kicker">Portal del alumno</p>
        <h1>Ingresar</h1>
        <p className="section-copy">
          Acceso privado para ver rutina, progreso, historial y comunicacion con el equipo.
        </p>
      </div>

      <form className="student-login-card" onSubmit={(event) => void handleSubmit(event)}>
        <label>
          Email
          <input name="email" type="email" required />
        </label>
        <label>
          Contrasena
          <input name="password" type="password" required />
        </label>
        {error ? <p className="form-error">{error}</p> : null}
        <button type="submit">Entrar</button>
      </form>
    </section>
  );
}
