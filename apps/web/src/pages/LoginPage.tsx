import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../features/auth/AuthProvider";
import { getFormString } from "../shared/forms/form-data";

export function LoginPage(): React.ReactElement {
  const auth = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    try {
      setError(null);
      await auth.login(getFormString(form, "email"), getFormString(form, "password"));
      void navigate("/");
    } catch {
      setError("No pudimos iniciar sesion con esos datos.");
    }
  }

  return (
    <section className="page-surface compact">
      <h1>Ingresar</h1>
      <form className="stack" onSubmit={(event) => void handleSubmit(event)}>
        <label>
          Email
          <input name="email" type="email" required />
        </label>
        <label>
          Contrasena
          <input name="password" type="password" required />
        </label>
        {error ? <p className="form-error">{error}</p> : null}
        <button type="submit">Iniciar sesion</button>
      </form>
    </section>
  );
}
