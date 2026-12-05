import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { Badge } from "../../shared/components/Badge";
import { Loader } from "../../shared/components/Loader";
import { apiClient } from "../../shared/http/http-client";
import type { Organization } from "./types";

export function OrganizationDetailPage(): React.ReactElement {
  const { id } = useParams();
  const navigate = useNavigate();
  const [organization, setOrganization] = useState<Organization | null>(null);

  const reload = useCallback(() => {
    if (id) void apiClient.get<Organization>(`/core/organizations/${id}`).then(setOrganization);
  }, [id]);

  useEffect(reload, [reload]);

  async function toggleActive(): Promise<void> {
    if (!organization) return;
    const path =
      organization.status === "ACTIVE"
        ? `/core/organizations/${organization.id}/deactivate`
        : `/core/organizations/${organization.id}/activate`;
    await apiClient.post(path);
    reload();
  }

  async function removeOrganization(): Promise<void> {
    if (!organization) return;
    if (
      !window.confirm(
        `Archivar la organizacion "${organization.name}"? Sus usuarios pierden acceso.`
      )
    ) {
      return;
    }
    await apiClient.delete(`/core/organizations/${organization.id}`);
    void navigate("/organizations");
  }

  if (!organization) {
    return <Loader />;
  }

  return (
    <section className="page-surface compact">
      <div className="page-header">
        <h1>{organization.name}</h1>
        <div className="action-row">
          <Link className="button-link" to={`/organizations/${organization.id}/edit`}>
            Editar
          </Link>
          <button type="button" onClick={() => void toggleActive()}>
            {organization.status === "ACTIVE" ? "Desactivar" : "Activar"}
          </button>
          <button type="button" onClick={() => void removeOrganization()}>
            Archivar
          </button>
        </div>
      </div>
      <dl className="detail-list">
        <dt>Estado</dt>
        <dd>
          <Badge>{organization.status}</Badge>
        </dd>
        <dt>Slug</dt>
        <dd>{organization.slug}</dd>
        <dt>Zona horaria</dt>
        <dd>{organization.timezone}</dd>
        <dt>Moneda</dt>
        <dd>{organization.currency}</dd>
        <dt>Idioma</dt>
        <dd>{organization.language}</dd>
      </dl>
    </section>
  );
}
