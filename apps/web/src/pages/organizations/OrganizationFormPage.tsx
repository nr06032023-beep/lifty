import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { FormEvent } from "react";

import { Input } from "../../shared/components/Input";
import { Select } from "../../shared/components/Select";
import { getFormString } from "../../shared/forms/form-data";
import { apiClient } from "../../shared/http/http-client";
import type { Organization } from "./types";

export function OrganizationFormPage(): React.ReactElement {
  const { id } = useParams();
  const navigate = useNavigate();
  const [organization, setOrganization] = useState<Organization | null>(null);
  const isEdit = Boolean(id);

  useEffect(() => {
    if (id) void apiClient.get<Organization>(`/core/organizations/${id}`).then(setOrganization);
  }, [id]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      name: getFormString(form, "name"),
      slug: getFormString(form, "slug"),
      status: getFormString(form, "status"),
      timezone: getFormString(form, "timezone"),
      currency: getFormString(form, "currency"),
      language: getFormString(form, "language"),
      logoUrl: getFormString(form, "logoUrl"),
      fiscalName: getFormString(form, "fiscalName"),
      fiscalId: getFormString(form, "fiscalId"),
      fiscalAddress: getFormString(form, "fiscalAddress")
    };

    const saved = isEdit
      ? await apiClient.patch<Organization>(`/core/organizations/${id}`, payload)
      : await apiClient.post<Organization>("/core/organizations", payload);

    void navigate(`/organizations/${saved.id}`);
  }

  return (
    <section className="page-surface">
      <h1>{isEdit ? "Editar organizacion" : "Crear organizacion"}</h1>
      <form
        className="form-grid"
        onSubmit={(event: FormEvent<HTMLFormElement>) => void handleSubmit(event)}
      >
        <Input label="Nombre" name="name" defaultValue={organization?.name} required />
        <Input
          label="Slug"
          name="slug"
          defaultValue={organization?.slug}
          disabled={isEdit}
          required
        />
        <Select
          label="Estado"
          name="status"
          defaultValue={organization?.status ?? "ACTIVE"}
          options={[
            { label: "Activo", value: "ACTIVE" },
            { label: "Inactivo", value: "INACTIVE" },
            { label: "Suspendido", value: "SUSPENDED" },
            { label: "Archivado", value: "ARCHIVED" }
          ]}
        />
        <Input
          label="Zona horaria"
          name="timezone"
          defaultValue={organization?.timezone ?? "America/Buenos_Aires"}
          required
        />
        <Input
          label="Moneda"
          name="currency"
          defaultValue={organization?.currency ?? "ARS"}
          maxLength={3}
          required
        />
        <Input
          label="Idioma"
          name="language"
          defaultValue={organization?.language ?? "es"}
          required
        />
        <Input label="Logo" name="logoUrl" defaultValue={organization?.logoUrl ?? ""} />
        <Input
          label="Razon fiscal"
          name="fiscalName"
          defaultValue={organization?.fiscalName ?? ""}
        />
        <Input
          label="Identificacion fiscal"
          name="fiscalId"
          defaultValue={organization?.fiscalId ?? ""}
        />
        <Input
          label="Direccion fiscal"
          name="fiscalAddress"
          defaultValue={organization?.fiscalAddress ?? ""}
        />
        <div className="form-actions">
          <button type="submit">Guardar</button>
        </div>
      </form>
    </section>
  );
}
