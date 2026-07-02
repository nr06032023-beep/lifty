import type { FormEvent } from "react";
import { useState } from "react";

import { Input } from "../shared/components/Input";
import { getFormString } from "../shared/forms/form-data";
import { apiClient } from "../shared/http/http-client";

export function ChangePasswordPage(): React.ReactElement {
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    await apiClient.post("/core/auth/change-password", {
      resetToken: getFormString(form, "resetToken"),
      newPassword: getFormString(form, "newPassword")
    });
    setMessage("Contrasena actualizada.");
  }

  return (
    <section className="page-surface compact">
      <h1>Cambiar contrasena</h1>
      <form className="stack" onSubmit={(event) => void handleSubmit(event)}>
        <Input label="Token" name="resetToken" required />
        <Input label="Nueva contrasena" name="newPassword" type="password" required />
        <button type="submit">Guardar</button>
      </form>
      {message ? <p className="form-success">{message}</p> : null}
    </section>
  );
}
