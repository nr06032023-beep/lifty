import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { Input } from "../../shared/components/Input";
import { Select } from "../../shared/components/Select";
import { getFormString } from "../../shared/forms/form-data";
import { apiClient } from "../../shared/http/http-client";
import type { User } from "./types";

export function UserFormPage(): React.ReactElement {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const isEdit = Boolean(id);

  useEffect(() => {
    if (id) void apiClient.get<User>(`/core/users/${id}`).then(setUser);
  }, [id]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const form = new FormData(event.currentTarget);

    if (isEdit) {
      await apiClient.patch<User>(`/core/users/${id}`, {
        firstName: getFormString(form, "firstName"),
        lastName: getFormString(form, "lastName"),
        phone: getFormString(form, "phone"),
        photoUrl: getFormString(form, "photoUrl"),
        status: getFormString(form, "status")
      });
    } else {
      await apiClient.post<User>("/core/users", {
        firstName: getFormString(form, "firstName"),
        lastName: getFormString(form, "lastName"),
        email: getFormString(form, "email"),
        password: getFormString(form, "password"),
        phone: getFormString(form, "phone"),
        photoUrl: getFormString(form, "photoUrl"),
        status: getFormString(form, "status")
      });
    }

    void navigate("/users");
  }

  return (
    <section className="page-surface">
      <h1>{isEdit ? "Editar usuario" : "Crear usuario"}</h1>
      <form className="form-grid" onSubmit={(event) => void handleSubmit(event)}>
        <Input label="Nombre" name="firstName" defaultValue={user?.firstName} required />
        <Input label="Apellido" name="lastName" defaultValue={user?.lastName} required />
        <Input
          label="Email"
          name="email"
          type="email"
          defaultValue={user?.email}
          disabled={isEdit}
          required={!isEdit}
        />
        {!isEdit ? <Input label="Contrasena" name="password" type="password" required /> : null}
        <Input label="Telefono" name="phone" defaultValue={user?.phone ?? ""} />
        <Input label="Foto" name="photoUrl" defaultValue={user?.photoUrl ?? ""} />
        <Select
          label="Estado"
          name="status"
          defaultValue={user?.status ?? "ACTIVE"}
          options={[
            { label: "Activo", value: "ACTIVE" },
            { label: "Invitado", value: "INVITED" },
            { label: "Email pendiente", value: "EMAIL_PENDING" },
            { label: "Deshabilitado", value: "DISABLED" },
            { label: "Archivado", value: "ARCHIVED" }
          ]}
        />
        <div className="form-actions">
          <button type="submit">Guardar</button>
        </div>
      </form>
    </section>
  );
}
