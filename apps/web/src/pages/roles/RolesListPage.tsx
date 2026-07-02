import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { EmptyState } from "../../shared/components/EmptyState";
import { Loader } from "../../shared/components/Loader";
import { Table } from "../../shared/components/Table";
import { apiClient } from "../../shared/http/http-client";
import type { Role } from "./types";

export function RolesListPage(): React.ReactElement {
  const [roles, setRoles] = useState<Role[] | null>(null);

  useEffect(() => {
    void apiClient.get<Role[]>("/core/roles").then(setRoles);
  }, []);

  return (
    <section className="page-surface">
      <div className="page-header">
        <h1>Roles</h1>
        <Link className="button-link" to="/roles/new">
          Crear rol
        </Link>
      </div>
      {!roles ? <Loader /> : null}
      {roles?.length === 0 ? <EmptyState title="No hay roles creados." /> : null}
      {roles && roles.length > 0 ? (
        <Table columns={["Nombre", "Descripcion", "Permisos", "Acciones"]}>
          {roles.map((role) => (
            <tr key={role.id}>
              <td>{role.name}</td>
              <td>{role.description ?? "-"}</td>
              <td>{role.permissions?.length ?? 0}</td>
              <td>
                <Link to={`/roles/${role.id}/edit`}>Editar</Link>{" "}
                <Link to={`/roles/${role.id}/permissions`}>Permisos</Link>
              </td>
            </tr>
          ))}
        </Table>
      ) : null}
    </section>
  );
}
