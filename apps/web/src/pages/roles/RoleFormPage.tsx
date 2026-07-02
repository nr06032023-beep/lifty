import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { Input } from "../../shared/components/Input";
import { getFormString } from "../../shared/forms/form-data";
import { apiClient } from "../../shared/http/http-client";
import type { Role } from "./types";

export function RoleFormPage(): React.ReactElement {
  const { id } = useParams();
  const navigate = useNavigate();
  const [role, setRole] = useState<Role | null>(null);
  const isEdit = Boolean(id);

  useEffect(() => {
    if (id) void apiClient.get<Role>(`/core/roles/${id}`).then(setRole);
  }, [id]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      organizationId: getFormString(form, "organizationId") || undefined,
      name: getFormString(form, "name"),
      description: getFormString(form, "description")
    };

    if (isEdit) {
      await apiClient.patch<Role>(`/core/roles/${id}`, payload);
    } else {
      await apiClient.post<Role>("/core/roles", payload);
    }

    void navigate("/roles");
  }

  return (
    <section className="page-surface compact">
      <h1>{isEdit ? "Editar rol" : "Crear rol"}</h1>
      <form className="stack" onSubmit={(event) => void handleSubmit(event)}>
        <Input
          label="Organizacion"
          name="organizationId"
          defaultValue={role?.organizationId ?? ""}
          disabled={isEdit}
        />
        <Input label="Nombre" name="name" defaultValue={role?.name} required />
        <Input label="Descripcion" name="description" defaultValue={role?.description ?? ""} />
        <button type="submit">Guardar</button>
      </form>
    </section>
  );
}
