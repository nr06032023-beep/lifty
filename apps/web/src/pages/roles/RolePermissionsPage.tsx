import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import { EmptyState } from "../../shared/components/EmptyState";
import { Loader } from "../../shared/components/Loader";
import { apiClient } from "../../shared/http/http-client";
import type { Permission } from "./types";

export function RolePermissionsPage(): React.ReactElement {
  const { id } = useParams();
  const [permissions, setPermissions] = useState<Permission[] | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    void apiClient.get<Permission[]>("/core/permissions").then(setPermissions);
  }, []);

  async function assign(permissionId: string): Promise<void> {
    if (!id) return;
    await apiClient.post(`/core/roles/${id}/permissions`, { permissionId });
    setMessage("Permiso asignado.");
  }

  return (
    <section className="page-surface">
      <h1>Asignar permisos</h1>
      {message ? <p className="form-success">{message}</p> : null}
      {!permissions ? <Loader /> : null}
      {permissions?.length === 0 ? <EmptyState title="No hay permisos disponibles." /> : null}
      <div className="permission-list">
        {permissions?.map((permission) => (
          <article className="card" key={permission.id}>
            <h2>{permission.code}</h2>
            <p>{permission.description}</p>
            <button type="button" onClick={() => void assign(permission.id)}>
              Asignar
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
