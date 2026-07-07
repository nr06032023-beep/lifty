import type { FormEvent } from "react";
import { useMemo, useEffect, useState } from "react";

import { Input } from "../../shared/components/Input";
import { Select } from "../../shared/components/Select";
import { Table } from "../../shared/components/Table";
import { getFormString } from "../../shared/forms/form-data";
import { apiClient } from "../../shared/http/http-client";
import type { Attendance, PagedResult } from "./operations-types";
import { unwrapPaged } from "./operations-types";
import { useCurrentOrganization } from "./use-current-organization";

export function AttendancePage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const [attendances, setAttendances] = useState<Attendance[]>([]);

  useEffect(() => {
    if (!organization) return;

    void apiClient
      .get<PagedResult<Attendance> | Attendance[]>(
        `/operations/attendances?organizationId=${organization.id}&limit=200`
      )
      .then((response) => setAttendances(unwrapPaged(response)));
  }, [organization]);

  const todayCount = useMemo(() => {
    const today = new Date().toDateString();
    return attendances.filter((item) => new Date(item.occurredAt).toDateString() === today).length;
  }, [attendances]);

  const peakHour = useMemo(() => {
    const hours = new Map<number, number>();
    for (const item of attendances) {
      const hour = new Date(item.occurredAt).getHours();
      hours.set(hour, (hours.get(hour) ?? 0) + 1);
    }

    return [...hours.entries()].sort((a, b) => b[1] - a[1]).at(0)?.[0] ?? null;
  }, [attendances]);

  async function create(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!organization) return;

    const form = new FormData(event.currentTarget);
    const attendance = await apiClient.post<Attendance>("/operations/attendances", {
      organizationId: organization.id,
      studentId: getFormString(form, "studentId"),
      method: getFormString(form, "method"),
      notes: getFormString(form, "notes")
    });

    setAttendances((items) => [attendance, ...items]);
    event.currentTarget.reset();
  }

  return (
    <section className="page-surface">
      <div className="surface-hero">
        <p className="section-kicker">Check-in</p>
        <div className="page-header">
          <div>
            <h1>Asistencia</h1>
            <p className="section-copy">
              Registro de ingresos con foco en velocidad de recepcion y trazabilidad diaria.
            </p>
          </div>
        </div>
      </div>

      <div className="kpi-grid">
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">how_to_reg</span>
            <span className="kpi-trend">Hoy</span>
          </div>
          <div>
            <p className="kpi-label">Ingresos hoy</p>
            <p className="kpi-value">{todayCount}</p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">qr_code_scanner</span>
            <span className="kpi-trend">Digital</span>
          </div>
          <div>
            <p className="kpi-label">QR</p>
            <p className="kpi-value">{attendances.filter((item) => item.method === "QR").length}</p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">support_agent</span>
            <span className="kpi-trend">Desk</span>
          </div>
          <div>
            <p className="kpi-label">Recepcion</p>
            <p className="kpi-value">
              {attendances.filter((item) => item.method === "RECEPTION").length}
            </p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">schedule</span>
            <span className="kpi-trend">Registro</span>
          </div>
          <div>
            <p className="kpi-label">Hora pico</p>
            <p className="kpi-value">{peakHour === null ? "-" : `${peakHour}:00`}</p>
          </div>
        </article>
      </div>

      <section className="table-panel">
        <div className="data-toolbar">
          <span className="chip active">{attendances.length} registros</span>
          <span className="muted">Datos reales de ingresos de la organizacion.</span>
        </div>
        <Table columns={["Alumno", "Metodo", "Fecha"]}>
          {attendances.map((item) => (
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
              <td>
                <span className="badge">{item.method}</span>
              </td>
              <td>{new Date(item.occurredAt).toLocaleString()}</td>
            </tr>
          ))}
        </Table>
      </section>

      <section className="glass-panel">
        <div className="panel-header">
          <h2>Ultimos ingresos</h2>
        </div>
        {attendances.length ? (
          <ul className="timeline">
            {attendances.slice(0, 5).map((item) => (
              <li key={item.id}>
                <strong>
                  {item.student
                    ? `${item.student.firstName} ${item.student.lastName}`
                    : "Alumno sin datos"}
                </strong>
                <span className="muted">
                  {item.method} - {new Date(item.occurredAt).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">Todavia no hay ingresos registrados.</p>
        )}
      </section>

      <details className="quick-form">
        <summary>Ingreso rapido</summary>
        <form className="form-grid" onSubmit={(event) => void create(event)}>
          <Input label="Alumno ID" name="studentId" required />
          <Select
            label="Metodo"
            name="method"
            defaultValue="RECEPTION"
            options={[
              { label: "Manual", value: "MANUAL" },
              { label: "QR", value: "QR" },
              { label: "Recepcion", value: "RECEPTION" }
            ]}
          />
          <Input label="Notas" name="notes" />
          <div className="form-actions">
            <button type="submit">Registrar ingreso</button>
          </div>
        </form>
      </details>
    </section>
  );
}
