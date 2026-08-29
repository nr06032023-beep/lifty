import type { FormEvent } from "react";
import { useEffect, useMemo, useState } from "react";

import { Badge } from "../../shared/components/Badge";
import { Input } from "../../shared/components/Input";
import { Modal } from "../../shared/components/Modal";
import { Select } from "../../shared/components/Select";
import { Table } from "../../shared/components/Table";
import { getFormString } from "../../shared/forms/form-data";
import { apiClient } from "../../shared/http/http-client";
import type { Trainer } from "./operations-types";
import { useCurrentOrganization } from "./use-current-organization";

type PagedTrainers = { data: Trainer[]; total: number; page: number; limit: number };

export function TrainersPage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [editing, setEditing] = useState<Trainer | null>(null);

  useEffect(() => {
    if (!organization) return;

    void apiClient
      .get<PagedTrainers>(`/operations/trainers?organizationId=${organization.id}`)
      .then((result) => setTrainers(result.data));
  }, [organization]);

  async function saveEdit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!organization || !editing) return;
    const form = new FormData(event.currentTarget);
    const updated = await apiClient.patch<Trainer>(`/operations/trainers/${editing.id}`, {
      organizationId: organization.id,
      firstName: getFormString(form, "firstName"),
      lastName: getFormString(form, "lastName"),
      email: getFormString(form, "email") || undefined,
      phone: getFormString(form, "phone") || undefined,
      specialties: getFormString(form, "specialties") || undefined,
      status: getFormString(form, "status")
    });
    setTrainers((items) => items.map((item) => (item.id === updated.id ? updated : item)));
    setEditing(null);
  }

  const activeCount = trainers.filter((trainer) => trainer.status === "ACTIVE").length;
  const inactiveCount = trainers.filter((trainer) => trainer.status !== "ACTIVE").length;
  const specialties = useMemo(
    () =>
      new Set(
        trainers
          .flatMap((trainer) => trainer.specialties?.split(",") ?? [])
          .map((specialty) => specialty.trim())
          .filter(Boolean)
      ).size,
    [trainers]
  );

  async function create(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!organization) return;

    const form = new FormData(event.currentTarget);
    const trainer = await apiClient.post<Trainer>("/operations/trainers", {
      organizationId: organization.id,
      firstName: getFormString(form, "firstName"),
      lastName: getFormString(form, "lastName"),
      email: getFormString(form, "email"),
      phone: getFormString(form, "phone"),
      specialties: getFormString(form, "specialties")
    });

    setTrainers((items) => [trainer, ...items]);
    event.currentTarget.reset();
  }

  return (
    <section className="page-surface">
      <div className="surface-hero">
        <p className="section-kicker">Equipo tecnico</p>
        <div className="page-header">
          <div>
            <h1>Entrenadores</h1>
            <p className="section-copy">
              Staff, especialidades y estado operativo alimentados por el backend.
            </p>
          </div>
        </div>
      </div>

      <div className="kpi-grid">
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">fitness_center</span>
            <span className="kpi-trend">Staff</span>
          </div>
          <div>
            <p className="kpi-label">Entrenadores</p>
            <p className="kpi-value">{trainers.length}</p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">verified</span>
            <span className="kpi-trend">Activo</span>
          </div>
          <div>
            <p className="kpi-label">Disponibles</p>
            <p className="kpi-value">{activeCount}</p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">person_off</span>
            <span className="kpi-trend">Estado</span>
          </div>
          <div>
            <p className="kpi-label">Inactivos</p>
            <p className="kpi-value">{inactiveCount}</p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">star</span>
            <span className="kpi-trend">Perfil</span>
          </div>
          <div>
            <p className="kpi-label">Especialidades</p>
            <p className="kpi-value">{specialties}</p>
          </div>
        </article>
      </div>

      <section className="table-panel">
        <div className="data-toolbar">
          <span className="chip active">{trainers.length} registros</span>
          <span className="muted">Crear y consultar entrenadores reales de la organizacion.</span>
        </div>
        <Table columns={["Entrenador", "Email", "Especialidades", "Estado", ""]}>
          {trainers.map((trainer) => (
            <tr key={trainer.id}>
              <td>
                <div className="member-cell">
                  <span className="avatar">
                    {trainer.firstName.at(0)}
                    {trainer.lastName.at(0)}
                  </span>
                  <strong>
                    {trainer.firstName} {trainer.lastName}
                  </strong>
                </div>
              </td>
              <td>{trainer.email ?? "-"}</td>
              <td>{trainer.specialties ?? "-"}</td>
              <td>
                <Badge>{trainer.status}</Badge>
              </td>
              <td>
                <button type="button" onClick={() => setEditing(trainer)}>
                  Editar
                </button>
              </td>
            </tr>
          ))}
        </Table>
      </section>

      <details className="quick-form">
        <summary>Alta de entrenador</summary>
        <form className="form-grid" onSubmit={(event) => void create(event)}>
          <Input label="Nombre" name="firstName" required />
          <Input label="Apellido" name="lastName" required />
          <Input label="Email" name="email" />
          <Input label="Telefono" name="phone" />
          <Input label="Especialidades" name="specialties" />
          <div className="form-actions">
            <button type="submit">Crear entrenador</button>
          </div>
        </form>
      </details>

      <Modal
        title={editing ? `Editar: ${editing.firstName} ${editing.lastName}` : "Editar entrenador"}
        open={editing !== null}
        onClose={() => setEditing(null)}
      >
        {editing ? (
          <form className="form-grid" onSubmit={(event) => void saveEdit(event)}>
            <Input label="Nombre" name="firstName" defaultValue={editing.firstName} required />
            <Input label="Apellido" name="lastName" defaultValue={editing.lastName} required />
            <Input label="Email" name="email" defaultValue={editing.email ?? ""} />
            <Input label="Telefono" name="phone" defaultValue={editing.phone ?? ""} />
            <Input
              label="Especialidades"
              name="specialties"
              defaultValue={editing.specialties ?? ""}
            />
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
            <div className="form-actions">
              <button type="submit">Guardar cambios</button>
            </div>
          </form>
        ) : null}
      </Modal>
    </section>
  );
}
