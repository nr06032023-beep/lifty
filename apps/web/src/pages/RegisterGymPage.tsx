import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";

import { getFormString } from "../shared/forms/form-data";
import { apiClient } from "../shared/http/http-client";

type CreatedUser = {
  id: string;
};

type CreatedOrganization = {
  id: string;
};

export function RegisterGymPage(): React.ReactElement {
  const [status, setStatus] = useState<"idle" | "done" | "error">("idle");

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    try {
      setStatus("idle");

      const user = await apiClient.post<CreatedUser>("/core/users", {
        firstName: getFormString(form, "firstName"),
        lastName: getFormString(form, "lastName"),
        email: getFormString(form, "email"),
        password: getFormString(form, "password"),
        phone: getFormString(form, "phone"),
        status: "ACTIVE"
      });

      const organization = await apiClient.post<CreatedOrganization>("/core/organizations", {
        name: getFormString(form, "organizationName"),
        slug: getFormString(form, "slug"),
        timezone: getFormString(form, "timezone"),
        currency: getFormString(form, "currency"),
        language: getFormString(form, "language")
      });

      await apiClient.post(`/core/organizations/${organization.id}/memberships`, {
        userId: user.id,
        role: "OWNER",
        status: "ACTIVE"
      });

      setStatus("done");
      event.currentTarget.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <section className="page-surface">
      <h1>Registro de gimnasio</h1>
      <form className="form-grid" onSubmit={(event) => void handleSubmit(event)}>
        <label>
          Nombre
          <input name="firstName" required />
        </label>
        <label>
          Apellido
          <input name="lastName" required />
        </label>
        <label>
          Email
          <input name="email" type="email" required />
        </label>
        <label>
          Contrasena
          <input name="password" type="password" required />
        </label>
        <label>
          Telefono
          <input name="phone" />
        </label>
        <label>
          Gimnasio
          <input name="organizationName" required />
        </label>
        <label>
          Identificador
          <input name="slug" pattern="[a-z0-9]+(-[a-z0-9]+)*" required />
        </label>
        <label>
          Zona horaria
          <input name="timezone" defaultValue="America/Buenos_Aires" required />
        </label>
        <label>
          Moneda
          <input name="currency" defaultValue="ARS" maxLength={3} required />
        </label>
        <label>
          Idioma
          <input name="language" defaultValue="es" required />
        </label>
        <div className="form-actions">
          <button type="submit">Crear gimnasio</button>
          <Link to="/login">Ya tengo cuenta</Link>
        </div>
      </form>
      {status === "done" ? (
        <p className="form-success">Gimnasio creado. Ya podes iniciar sesion.</p>
      ) : null}
      {status === "error" ? <p className="form-error">No pudimos crear el gimnasio.</p> : null}
    </section>
  );
}
