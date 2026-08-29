import type { FormEvent } from "react";
import { useEffect, useState } from "react";

import { Badge } from "../../shared/components/Badge";
import { Input } from "../../shared/components/Input";
import { Modal } from "../../shared/components/Modal";
import { Select } from "../../shared/components/Select";
import { Table } from "../../shared/components/Table";
import { getFormString } from "../../shared/forms/form-data";
import { apiClient } from "../../shared/http/http-client";
import type { Plan } from "./operations-types";
import { useCurrentOrganization } from "./use-current-organization";

type PagedPlans = { data: Plan[]; total: number; page: number; limit: number };

export function PlansPage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [editing, setEditing] = useState<Plan | null>(null);
  useEffect(() => {
    if (organization)
      void apiClient
        .get<PagedPlans>(`/operations/plans?organizationId=${organization.id}`)
        .then((result) => setPlans(result.data));
  }, [organization]);

  async function saveEdit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!organization || !editing) return;
    const form = new FormData(event.currentTarget);
    const updated = await apiClient.patch<Plan>(`/operations/plans/${editing.id}`, {
      organizationId: organization.id,
      name: getFormString(form, "name"),
      priceCents: Number(getFormString(form, "priceCents")),
      currency: getFormString(form, "currency"),
      durationDays: Number(getFormString(form, "durationDays")),
      frequency: getFormString(form, "frequency"),
      restrictions: getFormString(form, "restrictions") || undefined,
      autoRenew: getFormString(form, "autoRenew") === "on",
      status: getFormString(form, "status")
    });
    setPlans((items) => items.map((item) => (item.id === updated.id ? updated : item)));
    setEditing(null);
  }

  async function create(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!organization) return;
    const form = new FormData(event.currentTarget);
    const plan = await apiClient.post<Plan>("/operations/plans", {
      organizationId: organization.id,
      name: getFormString(form, "name"),
      priceCents: Number(getFormString(form, "priceCents")),
      currency: getFormString(form, "currency"),
      durationDays: Number(getFormString(form, "durationDays")),
      frequency: getFormString(form, "frequency"),
      restrictions: getFormString(form, "restrictions"),
      autoRenew: getFormString(form, "autoRenew") === "on"
    });
    setPlans((items) => [plan, ...items]);
    event.currentTarget.reset();
  }

  return (
    <section className="page-surface">
      <div className="surface-hero">
        <p className="section-kicker">Pricing</p>
        <div className="page-header">
          <div>
            <h1>Planes</h1>
            <p className="section-copy">Oferta comercial, precios y duracion de membresias.</p>
          </div>
        </div>
      </div>
      <div className="kpi-grid">
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">sell</span>
            <span className="kpi-trend">Catalogo</span>
          </div>
          <div>
            <p className="kpi-label">Planes</p>
            <p className="kpi-value">{plans.length}</p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">payments</span>
            <span className="kpi-trend">{plans.at(0)?.currency ?? "-"}</span>
          </div>
          <div>
            <p className="kpi-label">Ticket promedio</p>
            <p className="kpi-value">
              {plans.length
                ? Math.round(
                    plans.reduce((sum, plan) => sum + plan.priceCents, 0) / plans.length / 100
                  )
                : 0}
            </p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">autorenew</span>
            <span className="kpi-trend">Mensual</span>
          </div>
          <div>
            <p className="kpi-label">Frecuencias</p>
            <p className="kpi-value">{new Set(plans.map((plan) => plan.frequency)).size}</p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">verified</span>
            <span className="kpi-trend">Activo</span>
          </div>
          <div>
            <p className="kpi-label">Publicados</p>
            <p className="kpi-value">{plans.filter((plan) => plan.status === "ACTIVE").length}</p>
          </div>
        </article>
      </div>
      <section className="table-panel">
        <div className="data-toolbar">
          <span className="chip active">{plans.length} registros</span>
          <span className="muted">Planes comerciales cargados desde operaciones.</span>
        </div>
        <Table columns={["Plan", "Precio", "Duracion", "Frecuencia", "Estado", ""]}>
          {plans.map((plan) => (
            <tr key={plan.id}>
              <td>
                <strong>{plan.name}</strong>
              </td>
              <td>
                {plan.currency} {plan.priceCents / 100}
              </td>
              <td>{plan.durationDays} dias</td>
              <td>{plan.frequency}</td>
              <td>
                <Badge>{plan.status}</Badge>
              </td>
              <td>
                <button type="button" onClick={() => setEditing(plan)}>
                  Editar
                </button>
              </td>
            </tr>
          ))}
        </Table>
      </section>
      <details className="quick-form">
        <summary>Crear plan</summary>
        <form className="form-grid" onSubmit={(event) => void create(event)}>
          <Input label="Nombre" name="name" required />
          <Input label="Precio en centavos" name="priceCents" type="number" required />
          <Input label="Moneda" name="currency" defaultValue="ARS" required />
          <Input label="Duracion dias" name="durationDays" type="number" required />
          <Input label="Frecuencia" name="frequency" defaultValue="mensual" required />
          <Input label="Restricciones" name="restrictions" />
          <label>
            <input name="autoRenew" type="checkbox" /> Renovacion automatica
          </label>
          <div className="form-actions">
            <button type="submit">Crear plan</button>
          </div>
        </form>
      </details>

      <Modal
        title={editing ? `Editar: ${editing.name}` : "Editar plan"}
        open={editing !== null}
        onClose={() => setEditing(null)}
      >
        {editing ? (
          <form className="form-grid" onSubmit={(event) => void saveEdit(event)}>
            <Input label="Nombre" name="name" defaultValue={editing.name} required />
            <Input
              label="Precio en centavos"
              name="priceCents"
              type="number"
              defaultValue={editing.priceCents}
              required
            />
            <Input label="Moneda" name="currency" defaultValue={editing.currency} required />
            <Input
              label="Duracion dias"
              name="durationDays"
              type="number"
              defaultValue={editing.durationDays}
              required
            />
            <Input label="Frecuencia" name="frequency" defaultValue={editing.frequency} required />
            <Select
              label="Estado"
              name="status"
              defaultValue={editing.status}
              options={[
                { label: "Activo", value: "ACTIVE" },
                { label: "Inactivo", value: "INACTIVE" },
                { label: "Archivado", value: "ARCHIVED" }
              ]}
            />
            <label>
              <input name="autoRenew" type="checkbox" /> Renovacion automatica
            </label>
            <div className="form-actions">
              <button type="submit">Guardar cambios</button>
            </div>
          </form>
        ) : null}
      </Modal>
    </section>
  );
}
