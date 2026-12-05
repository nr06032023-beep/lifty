import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { Badge } from "../../shared/components/Badge";
import { EmptyState } from "../../shared/components/EmptyState";
import { Loader } from "../../shared/components/Loader";
import { Table } from "../../shared/components/Table";
import { apiClient } from "../../shared/http/http-client";
import type { User } from "./types";

export function UsersListPage(): React.ReactElement {
  const [users, setUsers] = useState<User[] | null>(null);

  const reload = (): void => {
    void apiClient.get<User[]>("/core/users").then(setUsers);
  };

  useEffect(reload, []);

  async function removeUser(user: User): Promise<void> {
    if (!window.confirm(`Archivar al usuario ${user.firstName} ${user.lastName}?`)) return;
    await apiClient.delete(`/core/users/${user.id}`);
    reload();
  }

  return (
    <section className="page-surface">
      <div className="page-header">
        <h1>Usuarios</h1>
        <Link className="button-link" to="/users/new">
          Crear usuario
        </Link>
      </div>
      {!users ? <Loader /> : null}
      {users?.length === 0 ? <EmptyState title="No hay usuarios creados." /> : null}
      {users && users.length > 0 ? (
        <Table columns={["Nombre", "Email", "Estado", "Acciones"]}>
          {users.map((user) => (
            <tr key={user.id}>
              <td>
                {user.firstName} {user.lastName}
              </td>
              <td>{user.email}</td>
              <td>
                <Badge>{user.status}</Badge>
              </td>
              <td>
                <Link to={`/users/${user.id}/edit`}>Editar</Link>{" "}
                <button type="button" onClick={() => void removeUser(user)}>
                  Archivar
                </button>
              </td>
            </tr>
          ))}
        </Table>
      ) : null}
    </section>
  );
}
