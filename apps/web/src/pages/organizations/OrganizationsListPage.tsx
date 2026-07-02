import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { Badge } from "../../shared/components/Badge";
import { EmptyState } from "../../shared/components/EmptyState";
import { Loader } from "../../shared/components/Loader";
import { Table } from "../../shared/components/Table";
import { apiClient } from "../../shared/http/http-client";
import type { Organization } from "./types";

export function OrganizationsListPage(): React.ReactElement {
  const [organizations, setOrganizations] = useState<Organization[] | null>(null);

  useEffect(() => {
    void apiClient.get<Organization[]>("/core/organizations").then(setOrganizations);
  }, []);

  return (
    <section className="page-surface">
      <div className="page-header">
        <h1>Organizaciones</h1>
        <Link className="button-link" to="/organizations/new">
          Crear organizacion
        </Link>
      </div>
      {!organizations ? <Loader /> : null}
      {organizations?.length === 0 ? <EmptyState title="No hay organizaciones creadas." /> : null}
      {organizations && organizations.length > 0 ? (
        <Table columns={["Nombre", "Slug", "Estado", "Acciones"]}>
          {organizations.map((organization) => (
            <tr key={organization.id}>
              <td>{organization.name}</td>
              <td>{organization.slug}</td>
              <td>
                <Badge>{organization.status}</Badge>
              </td>
              <td>
                <Link to={`/organizations/${organization.id}`}>Ver</Link>{" "}
                <Link to={`/organizations/${organization.id}/edit`}>Editar</Link>
              </td>
            </tr>
          ))}
        </Table>
      ) : null}
    </section>
  );
}
