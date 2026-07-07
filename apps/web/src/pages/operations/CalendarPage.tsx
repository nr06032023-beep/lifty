import type { FormEvent } from "react";
import { useEffect, useMemo, useState } from "react";

import { Input } from "../../shared/components/Input";
import { Select } from "../../shared/components/Select";
import { Table } from "../../shared/components/Table";
import { getFormString } from "../../shared/forms/form-data";
import { apiClient } from "../../shared/http/http-client";
import type { PagedResult } from "./operations-types";
import { unwrapPaged } from "./operations-types";
import { useCurrentOrganization } from "./use-current-organization";

type EventItem = { id: string; type: string; title: string; startsAt: string };

export function CalendarPage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const [events, setEvents] = useState<EventItem[]>([]);

  useEffect(() => {
    if (!organization) return;

    void apiClient
      .get<PagedResult<EventItem> | EventItem[]>(
        `/operations/events?organizationId=${organization.id}&limit=200`
      )
      .then((response) => setEvents(unwrapPaged(response)));
  }, [organization]);

  const upcomingEvents = useMemo(
    () =>
      [...events]
        .filter((item) => new Date(item.startsAt).getTime() >= Date.now())
        .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()),
    [events]
  );

  async function create(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!organization) return;

    const form = new FormData(event.currentTarget);
    const item = await apiClient.post<EventItem>("/operations/events", {
      organizationId: organization.id,
      type: getFormString(form, "type"),
      title: getFormString(form, "title"),
      startsAt: getFormString(form, "startsAt")
    });

    setEvents((items) => [item, ...items]);
    event.currentTarget.reset();
  }

  return (
    <section className="page-surface">
      <div className="surface-hero">
        <p className="section-kicker">Agenda</p>
        <div className="page-header">
          <div>
            <h1>Calendario operativo</h1>
            <p className="section-copy">
              Eventos, turnos y recordatorios con una grilla clara para coordinar el dia del equipo.
            </p>
          </div>
        </div>
      </div>

      <div className="kpi-grid">
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">event</span>
            <span className="kpi-trend">Agenda</span>
          </div>
          <div>
            <p className="kpi-label">Eventos</p>
            <p className="kpi-value">{events.length}</p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">groups</span>
            <span className="kpi-trend">Turnos</span>
          </div>
          <div>
            <p className="kpi-label">Citas</p>
            <p className="kpi-value">
              {events.filter((item) => item.type === "APPOINTMENT").length}
            </p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">notifications</span>
            <span className="kpi-trend">CRM</span>
          </div>
          <div>
            <p className="kpi-label">Recordatorios</p>
            <p className="kpi-value">{events.filter((item) => item.type === "REMINDER").length}</p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">warning</span>
            <span className="kpi-trend">Vence</span>
          </div>
          <div>
            <p className="kpi-label">Vencimientos</p>
            <p className="kpi-value">
              {events.filter((item) => item.type === "MEMBERSHIP_EXPIRATION").length}
            </p>
          </div>
        </article>
      </div>

      <div className="insight-grid">
        <section className="glass-panel">
          <div className="panel-header">
            <h2>Proximos eventos</h2>
            <span className="chip active">{upcomingEvents.length} pendientes</span>
          </div>
          {upcomingEvents.length ? (
            <ul className="timeline">
              {upcomingEvents.slice(0, 6).map((item) => (
                <li key={item.id}>
                  <strong>{item.title}</strong>
                  <span className="muted">
                    {item.type} - {new Date(item.startsAt).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">Todavia no hay eventos futuros cargados.</p>
          )}
        </section>

        <section className="glass-panel">
          <div className="panel-header">
            <h2>Crear evento</h2>
          </div>
          <p className="muted">
            La agenda usa el endpoint de operaciones para guardar eventos reales.
          </p>
        </section>
      </div>

      <section className="table-panel">
        <div className="data-toolbar">
          <span className="chip active">{events.length} registros</span>
          <span className="muted">Listado completo de eventos operativos.</span>
        </div>
        <Table columns={["Evento", "Tipo", "Fecha"]}>
          {events.map((item) => (
            <tr key={item.id}>
              <td>{item.title}</td>
              <td>{item.type}</td>
              <td>{new Date(item.startsAt).toLocaleString()}</td>
            </tr>
          ))}
        </Table>
      </section>

      <details className="quick-form">
        <summary>Crear evento</summary>
        <form className="form-grid" onSubmit={(event) => void create(event)}>
          <Input label="Titulo" name="title" required />
          <Select
            label="Tipo"
            name="type"
            options={[
              { label: "Alta", value: "STUDENT_CREATED" },
              { label: "Vencimiento", value: "MEMBERSHIP_EXPIRATION" },
              { label: "Turno", value: "APPOINTMENT" },
              { label: "Evento", value: "INTERNAL_EVENT" },
              { label: "Recordatorio", value: "REMINDER" }
            ]}
          />
          <Input label="Fecha" name="startsAt" type="datetime-local" required />
          <div className="form-actions">
            <button type="submit">Crear evento</button>
          </div>
        </form>
      </details>
    </section>
  );
}
