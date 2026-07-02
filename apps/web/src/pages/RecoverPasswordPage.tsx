import type { FormEvent } from "react";
import { useState } from "react";

import { Input } from "../shared/components/Input";
import { getFormString } from "../shared/forms/form-data";
import { apiClient } from "../shared/http/http-client";

export function RecoverPasswordPage(): React.ReactElement {
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    await apiClient.post("/core/auth/recover-password", { email: getFormString(form, "email") });
    setMessage("Si el email existe, se genero una solicitud de recuperacion.");
  }

  return (
    <section className="page-surface compact">
      <h1>Recuperar contrasena</h1>
      <form className="stack" onSubmit={(event) => void handleSubmit(event)}>
        <Input label="Email" name="email" type="email" required />
        <button type="submit">Continuar</button>
      </form>
      {message ? <p className="form-success">{message}</p> : null}
    </section>
  );
}
