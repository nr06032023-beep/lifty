import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { Badge } from "../../shared/components/Badge";
import { Loader } from "../../shared/components/Loader";
import { apiClient } from "../../shared/http/http-client";
import type { Organization } from "./types";

export function OrganizationDetailPage(): React.ReactElement {
  const { id } = useParams();
  const [organization, setOrganization] = useState<Organization | null>(null);

  useEffect(() => {
    if (id) void apiClient.get<Organization>(`/core/organizations/${id}`).then(setOrganization);
  }, [id]);

  if (!organization) {
    return <Loader />;
  }

  return (
    <section className="page-surface compact">
      <div className="page-header">
        <h1>{organization.name}</h1>
        <Link className="button-link" to={`/organizations/${organization.id}/edit`}>
          Editar
        </Link>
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
