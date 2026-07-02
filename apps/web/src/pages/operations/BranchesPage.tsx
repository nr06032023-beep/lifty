import type { FormEvent } from "react";
import { useEffect, useState } from "react";

import { Input } from "../../shared/components/Input";
import { Table } from "../../shared/components/Table";
import { getFormString } from "../../shared/forms/form-data";
import { apiClient } from "../../shared/http/http-client";
import { useCurrentOrganization } from "./use-current-organization";

type Branch = { id: string; name: string; address?: string | null; timezone?: string | null };

export function BranchesPage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const [branches, setBranches] = useState<Branch[]>([]);
  useEffect(() => {
    if (organization)
      void apiClient
        .get<Branch[]>(`/core/organizations/${organization.id}/branches`)
        .then(setBranches);
  }, [organization]);
  async function create(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!organization) return;
    const form = new FormData(event.currentTarget);
    const branch = await apiClient.post<Branch>(`/core/organizations/${organization.id}/branches`, {
      name: getFormString(form, "name"),
      address: getFormString(form, "address"),
      timezone: getFormString(form, "timezone")
    });
    setBranches((items) => [branch, ...items]);
    event.currentTarget.reset();
  }
  return (
    <section className="page-surface">
      <div className="surface-hero">
        <p className="section-kicker">Red operativa</p>
        <div className="page-header">
          <div>
            <h1>Sucursales</h1>
            <p className="section-copy">
              Ubicaciones, zonas horarias y puntos de operacion del gimnasio.
            </p>
          </div>
        </div>
      </div>
      <div className="kpi-grid">
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">storefront</span>
            <span className="kpi-trend">Sites</span>
          </div>
          <div>
            <p className="kpi-label">Sucursales</p>
            <p className="kpi-value">{branches.length}</p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">schedule</span>
            <span className="kpi-trend">TZ</span>
          </div>
          <div>
            <p className="kpi-label">Zonas</p>
            <p className="kpi-value">
              {new Set(branches.map((branch) => branch.timezone).filter(Boolean)).size}
            </p>
          </div>
        </article>
      </div>
      <section className="table-panel">
        <div className="data-toolbar">
          <span className="chip active">{branches.length} registros</span>
          <span className="muted">Sucursales cargadas desde core.</span>
        </div>
        <Table columns={["Sucursal", "Direccion", "Zona horaria"]}>
          {branches.map((branch) => (
            <tr key={branch.id}>
              <td>
                <strong>{branch.name}</strong>
              </td>
              <td>{branch.address ?? "-"}</td>
              <td>{branch.timezone ?? "-"}</td>
            </tr>
          ))}
        </Table>
      </section>
      <details className="quick-form">
        <summary>Crear sucursal</summary>
        <form className="form-grid" onSubmit={(event) => void create(event)}>
          <Input label="Nombre" name="name" required />
          <Input label="Direccion" name="address" />
          <Input label="Zona horaria" name="timezone" />
          <div className="form-actions">
            <button type="submit">Crear sucursal</button>
          </div>
        </form>
      </details>
    </section>
  );
}
