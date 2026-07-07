import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { Input } from "../../shared/components/Input";
import { Table } from "../../shared/components/Table";
import { getFormString } from "../../shared/forms/form-data";
import { apiClient } from "../../shared/http/http-client";
import { useCurrentOrganization } from "../operations/use-current-organization";
import type { Assignment, PagedResult } from "./training-types";
import { unwrapPaged } from "./training-types";

export function RoutineAssignmentsPage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const [items, setItems] = useState<Assignment[]>([]);
  useEffect(() => {
    if (organization)
      void apiClient
        .get<Assignment[] | PagedResult<Assignment>>(
          `/training/assignments?organizationId=${organization.id}`
        )
        .then((response) => setItems(unwrapPaged(response)));
  }, [organization]);
  async function assign(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!organization) return;
    const form = new FormData(event.currentTarget);
    const item = await apiClient.post<Assignment>("/training/assignments", {
      organizationId: organization.id,
      routineId: getFormString(form, "routineId"),
      studentId: getFormString(form, "studentId"),
      startsAt: getFormString(form, "startsAt"),
      endsAt: getFormString(form, "endsAt")
    });
    setItems((current) => [item, ...current]);
    event.currentTarget.reset();
  }
  return (
    <section className="page-surface">
      <div className="surface-hero">
        <p className="section-kicker">Programacion</p>
        <div className="page-header">
          <div>
            <h1>Asignacion de rutinas</h1>
            <p className="section-copy">Control de planes activos por alumno, fecha y estado.</p>
          </div>
        </div>
      </div>
      <div className="kpi-grid">
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">assignment</span>
            <span className="kpi-trend">Activas</span>
          </div>
          <div>
            <p className="kpi-label">Asignaciones</p>
            <p className="kpi-value">{items.length}</p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">groups</span>
            <span className="kpi-trend">Alumnos</span>
          </div>
          <div>
            <p className="kpi-label">Con rutina</p>
            <p className="kpi-value">
              {
                new Set(
                  items
                    .map((item) =>
                      item.student
                        ? `${item.student.firstName}-${item.student.lastName}`
                        : undefined
                    )
                    .filter(Boolean)
                ).size
              }
            </p>
          </div>
        </article>
      </div>
      <section className="table-panel">
        <div className="data-toolbar">
          <span className="chip active">{items.length} registros</span>
          <span className="muted">Asignaciones reales del modulo training.</span>
        </div>
        <Table columns={["Alumno", "Rutina", "Inicio", "Estado"]}>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                <div className="member-cell">
                  <span className="avatar">
                    {item.student?.firstName?.at(0)}
                    {item.student?.lastName?.at(0)}
                  </span>
                  <strong>
                    {item.student
                      ? `${item.student.firstName} ${item.student.lastName}`
                      : "Alumno sin datos"}
                  </strong>
                </div>
              </td>
              <td>{item.routine?.name ?? "Rutina sin datos"}</td>
              <td>{item.startsAt ? item.startsAt.slice(0, 10) : "-"}</td>
              <td>
                <span className="badge">{item.status}</span>
              </td>
            </tr>
          ))}
        </Table>
      </section>
      <details className="quick-form">
        <summary>Asignar rutina</summary>
        <form className="form-grid" onSubmit={(event) => void assign(event)}>
          <Input label="Rutina ID" name="routineId" required />
          <Input label="Alumno ID" name="studentId" required />
          <Input label="Inicio" name="startsAt" type="date" required />
          <Input label="Fin" name="endsAt" type="date" />
          <div className="form-actions">
            <button type="submit">Asignar rutina</button>
          </div>
        </form>
      </details>
    </section>
  );
}
