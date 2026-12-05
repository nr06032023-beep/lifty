import type { FormEvent, MouseEvent as ReactMouseEvent } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { EntitySelect } from "../../shared/components/EntitySelect";
import { Input } from "../../shared/components/Input";
import { Modal } from "../../shared/components/Modal";
import { Select } from "../../shared/components/Select";
import { getFormString } from "../../shared/forms/form-data";
import { apiClient } from "../../shared/http/http-client";
import type { Trainer } from "./operations-types";
import { useCurrentOrganization } from "./use-current-organization";

type ScheduleEvent = {
  id: string;
  type: string;
  title: string;
  capacity?: number | null;
  startsAt: string;
  endsAt: string;
  status: string;
  notes?: string | null;
  trainer?: { id: string; firstName: string; lastName: string } | null;
};

type ViewMode = "week" | "month" | "list";

const EVENT_TYPES = [
  { label: "Clase grupal", value: "GROUP_CLASS" },
  { label: "Entrenamiento personal", value: "PERSONAL_TRAINING" },
  { label: "Evaluacion fisica", value: "PHYSICAL_ASSESSMENT" },
  { label: "Bloqueo de horario", value: "BLOCKED_TIME" }
];

const TYPE_ACCENT: Record<string, string> = {
  GROUP_CLASS: "var(--color-brand)",
  PERSONAL_TRAINING: "var(--color-success)",
  PHYSICAL_ASSESSMENT: "var(--color-accent)",
  BLOCKED_TIME: "var(--color-muted)"
};

const DAY_START = 6; // 06:00
const DAY_END = 23; // 23:00
const HOUR_PX = 52;
const HOURS = Array.from({ length: DAY_END - DAY_START }, (_, i) => DAY_START + i);
const WEEKDAY_LABELS = ["Lun", "Mar", "Mie", "Jue", "Vie", "Sab", "Dom"];

// ─── Utilidades de fecha ─────────────────────────────────────────────────────

function startOfWeek(date: Date): Date {
  const result = new Date(date);
  const day = (result.getDay() + 6) % 7; // lunes = 0
  result.setDate(result.getDate() - day);
  result.setHours(0, 0, 0, 0);
  return result;
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function sameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function minutesOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

function hourLabel(hour: number): string {
  return `${String(hour).padStart(2, "0")}:00`;
}

function timeLabel(value: string): string {
  return new Date(value).toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" });
}

function typeLabel(value: string): string {
  return EVENT_TYPES.find((item) => item.value === value)?.label ?? value;
}

function toLocalInput(date: Date): string {
  const copy = new Date(date);
  copy.setMinutes(copy.getMinutes() - copy.getTimezoneOffset());
  return copy.toISOString().slice(0, 16);
}

// ─── Página ──────────────────────────────────────────────────────────────────

export function AgendaPage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const [view, setView] = useState<ViewMode>("week");
  const [anchor, setAnchor] = useState(() => new Date());
  const [events, setEvents] = useState<ScheduleEvent[]>([]);
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [filterType, setFilterType] = useState("");
  const [selected, setSelected] = useState<ScheduleEvent | null>(null);
  const [modal, setModal] = useState<{ mode: "create" | "edit"; prefill?: Date } | null>(null);
  const [trainerId, setTrainerId] = useState("");

  const weekStart = useMemo(() => startOfWeek(anchor), [anchor]);
  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart]
  );

  // Rango de fechas a pedir segun la vista.
  const range = useMemo(() => {
    if (view === "week") {
      return { from: weekStart, to: addDays(weekStart, 7) };
    }
    if (view === "month") {
      const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
      const gridStart = startOfWeek(first);
      return { from: gridStart, to: addDays(gridStart, 42) };
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return { from: today, to: addDays(today, 60) };
  }, [view, weekStart, anchor]);

  const reload = useCallback(() => {
    if (!organization) return;
    const params = new URLSearchParams({
      organizationId: organization.id,
      from: range.from.toISOString(),
      to: range.to.toISOString()
    });
    void apiClient
      .get<ScheduleEvent[]>(`/operations/schedule-events?${params.toString()}`)
      .then(setEvents);
  }, [organization, range]);

  useEffect(() => {
    reload();
  }, [reload]);

  useEffect(() => {
    if (!organization) return;
    void apiClient
      .get<{ data: Trainer[] }>(`/operations/trainers?organizationId=${organization.id}&limit=200`)
      .then((result) => setTrainers(result.data));
  }, [organization]);

  const visibleEvents = useMemo(
    () => (filterType ? events.filter((item) => item.type === filterType) : events),
    [events, filterType]
  );

  const weekEvents = useMemo(
    () =>
      visibleEvents.filter((item) => {
        const start = new Date(item.startsAt);
        return start >= weekStart && start < addDays(weekStart, 7);
      }),
    [visibleEvents, weekStart]
  );

  function step(direction: number): void {
    if (view === "month") {
      setAnchor((prev) => new Date(prev.getFullYear(), prev.getMonth() + direction, 1));
    } else {
      setAnchor((prev) => addDays(prev, direction * 7));
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!organization) return;
    const form = new FormData(event.currentTarget);
    const capacity = getFormString(form, "capacity");
    const payload = {
      organizationId: organization.id,
      trainerId: trainerId || undefined,
      type: getFormString(form, "type"),
      title: getFormString(form, "title"),
      capacity: capacity ? Number(capacity) : undefined,
      startsAt: new Date(getFormString(form, "startsAt")).toISOString(),
      endsAt: new Date(getFormString(form, "endsAt")).toISOString(),
      notes: getFormString(form, "notes") || undefined
    };
    if (modal?.mode === "edit" && selected) {
      const updated = await apiClient.patch<ScheduleEvent>(
        `/operations/schedule-events/${selected.id}`,
        payload
      );
      setSelected(updated);
    } else {
      await apiClient.post("/operations/schedule-events", payload);
    }
    setModal(null);
    setTrainerId("");
    reload();
  }

  async function remove(id: string): Promise<void> {
    if (!organization) return;
    if (!window.confirm("Eliminar este evento de la agenda?")) return;
    await apiClient.delete(`/operations/schedule-events/${id}?organizationId=${organization.id}`);
    setSelected(null);
    reload();
  }

  function openCreate(prefill?: Date): void {
    setTrainerId("");
    setModal(prefill ? { mode: "create", prefill } : { mode: "create" });
  }

  function openEdit(): void {
    if (!selected) return;
    setTrainerId(selected.trainer?.id ?? "");
    setModal({ mode: "edit" });
  }

  const rangeLabel =
    view === "month"
      ? anchor.toLocaleDateString("es-AR", { month: "long", year: "numeric" })
      : `${weekDays[0]?.toLocaleDateString("es-AR", { day: "numeric", month: "short" })} – ${weekDays[6]?.toLocaleDateString("es-AR", { day: "numeric", month: "short", year: "numeric" })}`;

  return (
    <section className="page-surface agenda">
      {/* Controles superiores */}
      <div className="agenda-toolbar">
        <div>
          <h1>Agenda</h1>
          <div className="agenda-nav">
            <button
              type="button"
              className="agenda-navbtn"
              aria-label="Anterior"
              onClick={() => step(-1)}
            >
              <span className="material-symbols-outlined">chevron_left</span>
            </button>
            <span className="agenda-range">{rangeLabel}</span>
            <button
              type="button"
              className="agenda-navbtn"
              aria-label="Siguiente"
              onClick={() => step(1)}
            >
              <span className="material-symbols-outlined">chevron_right</span>
            </button>
            <button type="button" className="agenda-today" onClick={() => setAnchor(new Date())}>
              Hoy
            </button>
          </div>
        </div>

        <div className="agenda-viewtoggle">
          {(
            [
              ["week", "Semana"],
              ["month", "Mes"],
              ["list", "Lista"]
            ] as Array<[ViewMode, string]>
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              className={view === value ? "active" : ""}
              onClick={() => setView(value)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="agenda-actions">
          <select
            className="agenda-filter"
            value={filterType}
            onChange={(event) => setFilterType(event.target.value)}
          >
            <option value="">Todos los tipos</option>
            {EVENT_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
          <button type="button" onClick={() => openCreate()}>
            <span className="material-symbols-outlined">add_circle</span>
            Nuevo evento
          </button>
        </div>
      </div>

      <div className="agenda-layout">
        <div className="agenda-main">
          {view === "week" ? (
            <WeekGrid
              days={weekDays}
              events={weekEvents}
              selectedId={selected?.id ?? null}
              onSelect={setSelected}
              onEmptyClick={openCreate}
            />
          ) : null}
          {view === "month" ? (
            <MonthGrid
              anchor={anchor}
              events={visibleEvents}
              selectedId={selected?.id ?? null}
              onSelect={setSelected}
              onDayClick={openCreate}
            />
          ) : null}
          {view === "list" ? (
            <ListView
              events={visibleEvents}
              selectedId={selected?.id ?? null}
              onSelect={setSelected}
            />
          ) : null}
        </div>

        <aside className="agenda-detail">
          {selected ? (
            <SelectedCard
              event={selected}
              onEdit={openEdit}
              onDelete={() => void remove(selected.id)}
            />
          ) : (
            <div className="glass-panel agenda-empty-detail">
              <span className="material-symbols-outlined">event_note</span>
              <p className="muted">Selecciona un evento del calendario para ver el detalle.</p>
            </div>
          )}
          <WeekSummary events={weekEvents} />
        </aside>
      </div>

      {/* FAB */}
      <button
        type="button"
        className="agenda-fab"
        aria-label="Nuevo evento"
        onClick={() => openCreate()}
      >
        <span className="material-symbols-outlined">add</span>
      </button>

      <Modal
        title={modal?.mode === "edit" ? "Editar evento" : "Nuevo evento"}
        open={modal !== null}
        onClose={() => setModal(null)}
      >
        {modal ? (
          <form
            className="form-grid"
            key={modal.mode + (selected?.id ?? "")}
            onSubmit={(event) => void submit(event)}
          >
            <Input
              label="Titulo"
              name="title"
              defaultValue={modal.mode === "edit" ? (selected?.title ?? "") : ""}
              required
            />
            <Select
              label="Tipo"
              name="type"
              defaultValue={
                modal.mode === "edit" ? (selected?.type ?? "GROUP_CLASS") : "GROUP_CLASS"
              }
              options={EVENT_TYPES}
            />
            <EntitySelect
              label="Entrenador"
              options={trainers.map((trainer) => ({
                id: trainer.id,
                label: `${trainer.firstName} ${trainer.lastName}`
              }))}
              value={trainerId}
              onChange={setTrainerId}
              placeholder="Sin entrenador"
            />
            <Input
              label="Comienza"
              name="startsAt"
              type="datetime-local"
              defaultValue={
                modal.mode === "edit" && selected
                  ? toLocalInput(new Date(selected.startsAt))
                  : modal.prefill
                    ? toLocalInput(modal.prefill)
                    : ""
              }
              required
            />
            <Input
              label="Termina"
              name="endsAt"
              type="datetime-local"
              defaultValue={
                modal.mode === "edit" && selected
                  ? toLocalInput(new Date(selected.endsAt))
                  : modal.prefill
                    ? toLocalInput(new Date(modal.prefill.getTime() + 60 * 60 * 1000))
                    : ""
              }
              required
            />
            <Input
              label="Cupo"
              name="capacity"
              type="number"
              defaultValue={modal.mode === "edit" ? (selected?.capacity?.toString() ?? "") : ""}
            />
            <Input
              label="Notas"
              name="notes"
              defaultValue={modal.mode === "edit" ? (selected?.notes ?? "") : ""}
            />
            <div className="form-actions">
              <button type="submit">
                {modal.mode === "edit" ? "Guardar cambios" : "Crear evento"}
              </button>
              <button type="button" onClick={() => setModal(null)}>
                Cancelar
              </button>
            </div>
          </form>
        ) : null}
      </Modal>
    </section>
  );
}

// ─── Vista semanal (grilla de horarios) ──────────────────────────────────────

function WeekGrid({
  days,
  events,
  selectedId,
  onSelect,
  onEmptyClick
}: {
  days: Date[];
  events: ScheduleEvent[];
  selectedId: string | null;
  onSelect: (event: ScheduleEvent) => void;
  onEmptyClick: (prefill: Date) => void;
}): React.ReactElement {
  const today = new Date();
  const bodyHeight = HOURS.length * HOUR_PX;

  function handleColumnClick(day: Date, event: ReactMouseEvent<HTMLDivElement>): void {
    const rect = event.currentTarget.getBoundingClientRect();
    const y = event.clientY - rect.top;
    const hour = Math.min(DAY_END - 1, DAY_START + Math.floor(y / HOUR_PX));
    const start = new Date(day);
    start.setHours(hour, 0, 0, 0);
    onEmptyClick(start);
  }

  return (
    <div className="agenda-week">
      <div className="agenda-week__head">
        <div className="agenda-week__corner" />
        {days.map((day) => {
          const isToday = sameDay(day, today);
          return (
            <div
              key={day.toISOString()}
              className={`agenda-week__dayhead${isToday ? " agenda-week__dayhead--today" : ""}`}
            >
              <span className="agenda-week__dow">{WEEKDAY_LABELS[(day.getDay() + 6) % 7]}</span>
              <span className="agenda-week__daynum">{day.getDate()}</span>
            </div>
          );
        })}
      </div>

      <div className="agenda-week__body" style={{ height: bodyHeight }}>
        <div className="agenda-timecol">
          {HOURS.map((hour) => (
            <div key={hour} className="agenda-timecol__slot" style={{ height: HOUR_PX }}>
              <span>{hourLabel(hour)}</span>
            </div>
          ))}
        </div>

        {days.map((day) => {
          const isToday = sameDay(day, today);
          const dayEvents = events.filter((item) => sameDay(new Date(item.startsAt), day));
          const nowTop =
            isToday && minutesOfDay(today) >= DAY_START * 60 && minutesOfDay(today) <= DAY_END * 60
              ? ((minutesOfDay(today) - DAY_START * 60) / 60) * HOUR_PX
              : null;
          return (
            <div
              key={day.toISOString()}
              className={`agenda-daycol${isToday ? " agenda-daycol--today" : ""}`}
              style={{
                height: bodyHeight,
                backgroundImage: `repeating-linear-gradient(to bottom, transparent, transparent ${HOUR_PX - 1}px, var(--color-border-soft) ${HOUR_PX - 1}px, var(--color-border-soft) ${HOUR_PX}px)`
              }}
              onClick={(event) => handleColumnClick(day, event)}
            >
              {nowTop != null ? <div className="agenda-now" style={{ top: nowTop }} /> : null}
              {dayEvents.map((item) => {
                const start = new Date(item.startsAt);
                const end = new Date(item.endsAt);
                const top = Math.max(0, ((minutesOfDay(start) - DAY_START * 60) / 60) * HOUR_PX);
                const rawHeight = ((end.getTime() - start.getTime()) / 3_600_000) * HOUR_PX;
                const height = Math.max(26, rawHeight - 2);
                const accent = TYPE_ACCENT[item.type] ?? "var(--color-brand)";
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`agenda-event${selectedId === item.id ? " agenda-event--selected" : ""}`}
                    style={{ top, height, borderLeftColor: accent }}
                    onClick={(event) => {
                      event.stopPropagation();
                      onSelect(item);
                    }}
                  >
                    <span className="agenda-event__title">{item.title}</span>
                    <span className="agenda-event__time">
                      {timeLabel(item.startsAt)} - {timeLabel(item.endsAt)}
                    </span>
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Vista mensual ───────────────────────────────────────────────────────────

function MonthGrid({
  anchor,
  events,
  selectedId,
  onSelect,
  onDayClick
}: {
  anchor: Date;
  events: ScheduleEvent[];
  selectedId: string | null;
  onSelect: (event: ScheduleEvent) => void;
  onDayClick: (prefill: Date) => void;
}): React.ReactElement {
  const today = new Date();
  const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
  const gridStart = startOfWeek(first);
  const cells = Array.from({ length: 42 }, (_, i) => addDays(gridStart, i));

  return (
    <div className="agenda-month">
      <div className="agenda-month__head">
        {WEEKDAY_LABELS.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      <div className="agenda-month__grid">
        {cells.map((day) => {
          const inMonth = day.getMonth() === anchor.getMonth();
          const isToday = sameDay(day, today);
          const dayEvents = events
            .filter((item) => sameDay(new Date(item.startsAt), day))
            .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
          return (
            <div
              key={day.toISOString()}
              className={`agenda-month__cell${inMonth ? "" : " agenda-month__cell--muted"}${isToday ? " agenda-month__cell--today" : ""}`}
              onClick={() => {
                const start = new Date(day);
                start.setHours(9, 0, 0, 0);
                onDayClick(start);
              }}
            >
              <span className="agenda-month__num">{day.getDate()}</span>
              <div className="agenda-month__chips">
                {dayEvents.slice(0, 3).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`agenda-month__chip${selectedId === item.id ? " agenda-month__chip--selected" : ""}`}
                    style={{ borderLeftColor: TYPE_ACCENT[item.type] ?? "var(--color-brand)" }}
                    onClick={(event) => {
                      event.stopPropagation();
                      onSelect(item);
                    }}
                  >
                    {timeLabel(item.startsAt)} {item.title}
                  </button>
                ))}
                {dayEvents.length > 3 ? (
                  <span className="muted agenda-month__more">+{dayEvents.length - 3} mas</span>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Vista lista ─────────────────────────────────────────────────────────────

function ListView({
  events,
  selectedId,
  onSelect
}: {
  events: ScheduleEvent[];
  selectedId: string | null;
  onSelect: (event: ScheduleEvent) => void;
}): React.ReactElement {
  const upcoming = events
    .filter((item) => new Date(item.endsAt) >= new Date())
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const byDay = new Map<string, ScheduleEvent[]>();
  for (const item of upcoming) {
    const key = new Date(item.startsAt).toLocaleDateString("es-AR", {
      weekday: "long",
      day: "2-digit",
      month: "short"
    });
    byDay.set(key, [...(byDay.get(key) ?? []), item]);
  }

  if (byDay.size === 0) {
    return (
      <div className="glass-panel agenda-empty-detail">
        <span className="material-symbols-outlined">event_busy</span>
        <p className="muted">No hay eventos proximos. Crea uno con "Nuevo evento".</p>
      </div>
    );
  }

  return (
    <div className="agenda-list">
      {[...byDay.entries()].map(([day, dayEvents]) => (
        <section className="glass-panel" key={day}>
          <div className="panel-header">
            <h2>{day}</h2>
            <span className="chip active">{dayEvents.length} evento(s)</span>
          </div>
          <ul className="agenda-list__items">
            {dayEvents.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className={`agenda-list__row${selectedId === item.id ? " agenda-list__row--selected" : ""}`}
                  onClick={() => onSelect(item)}
                >
                  <span
                    className="agenda-list__dot"
                    style={{ background: TYPE_ACCENT[item.type] ?? "var(--color-brand)" }}
                  />
                  <span className="agenda-list__time">
                    {timeLabel(item.startsAt)} - {timeLabel(item.endsAt)}
                  </span>
                  <span className="agenda-list__title">{item.title}</span>
                  <span className="muted">
                    {item.trainer
                      ? `${item.trainer.firstName} ${item.trainer.lastName}`
                      : "Sin entrenador"}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

// ─── Panel de detalle ────────────────────────────────────────────────────────

function SelectedCard({
  event,
  onEdit,
  onDelete
}: {
  event: ScheduleEvent;
  onEdit: () => void;
  onDelete: () => void;
}): React.ReactElement {
  return (
    <div className="glass-panel agenda-selected">
      <span className="agenda-selected__badge">{typeLabel(event.type)}</span>
      <h3>{event.title}</h3>
      <p className="muted agenda-selected__when">
        <span className="material-symbols-outlined">schedule</span>
        {new Date(event.startsAt).toLocaleDateString("es-AR", {
          weekday: "long",
          day: "2-digit",
          month: "short"
        })}
        , {timeLabel(event.startsAt)} — {timeLabel(event.endsAt)}
      </p>

      <div className="agenda-selected__row">
        <span className="material-symbols-outlined">person</span>
        <span>
          {event.trainer
            ? `${event.trainer.firstName} ${event.trainer.lastName}`
            : "Sin entrenador asignado"}
        </span>
      </div>
      {event.capacity ? (
        <div className="agenda-selected__row">
          <span className="material-symbols-outlined">groups</span>
          <span>Cupo maximo: {event.capacity}</span>
        </div>
      ) : null}
      {event.notes ? (
        <div className="agenda-selected__row">
          <span className="material-symbols-outlined">notes</span>
          <span>{event.notes}</span>
        </div>
      ) : null}

      <div className="form-actions">
        <button type="button" onClick={onEdit}>
          Editar
        </button>
        <button type="button" className="agenda-danger" onClick={onDelete}>
          Eliminar
        </button>
      </div>
    </div>
  );
}

function WeekSummary({ events }: { events: ScheduleEvent[] }): React.ReactElement {
  const counts = {
    total: events.length,
    group: events.filter((item) => item.type === "GROUP_CLASS").length,
    personal: events.filter((item) => item.type === "PERSONAL_TRAINING").length,
    assessment: events.filter((item) => item.type === "PHYSICAL_ASSESSMENT").length
  };
  return (
    <div className="glass-panel agenda-summary">
      <h4 className="agenda-summary__title">Resumen de la semana</h4>
      <div className="agenda-summary__row">
        <span className="muted">Eventos totales</span>
        <strong>{counts.total}</strong>
      </div>
      <div className="agenda-summary__row">
        <span className="agenda-dot" style={{ background: "var(--color-brand)" }} />
        <span className="muted">Clases grupales</span>
        <strong>{counts.group}</strong>
      </div>
      <div className="agenda-summary__row">
        <span className="agenda-dot" style={{ background: "var(--color-success)" }} />
        <span className="muted">Entrenamientos personales</span>
        <strong>{counts.personal}</strong>
      </div>
      <div className="agenda-summary__row">
        <span className="agenda-dot" style={{ background: "var(--color-accent)" }} />
        <span className="muted">Evaluaciones fisicas</span>
        <strong>{counts.assessment}</strong>
      </div>
    </div>
  );
}
