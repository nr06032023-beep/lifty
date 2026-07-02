import type { FormEvent } from "react";
import { useEffect, useState } from "react";

import { Card } from "../../shared/components/Card";
import { Input } from "../../shared/components/Input";
import { Select } from "../../shared/components/Select";
import { Table } from "../../shared/components/Table";
import { getFormString } from "../../shared/forms/form-data";
import { apiClient } from "../../shared/http/http-client";
import { useCurrentOrganization } from "../operations/use-current-organization";

type AnyRecord = Record<string, unknown>;

function asText(value: unknown): string {
  if (value === null || value === undefined) return "-";
  if (typeof value === "object") return JSON.stringify(value);
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean" || typeof value === "bigint")
    return value.toString();
  return "-";
}

export function AgendaPage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const [items, setItems] = useState<AnyRecord[]>([]);
  useEffect(() => {
    if (organization)
      void apiClient
        .get<AnyRecord[]>(`/advanced/schedule-events?organizationId=${organization.id}`)
        .then(setItems);
  }, [organization]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!organization) return;
    const form = new FormData(event.currentTarget);
    const item = await apiClient.post<AnyRecord>("/advanced/schedule-events", {
      organizationId: organization.id,
      trainerId: getFormString(form, "trainerId"),
      type: getFormString(form, "type"),
      title: getFormString(form, "title"),
      capacity: Number(getFormString(form, "capacity")),
      startsAt: getFormString(form, "startsAt"),
      endsAt: getFormString(form, "endsAt"),
      notes: getFormString(form, "notes")
    });
    setItems((current) => [item, ...current]);
    event.currentTarget.reset();
  }
  return (
    <section className="page-surface">
      <h1>Agenda profesional</h1>
      <form className="form-grid" onSubmit={(event) => void submit(event)}>
        <Select
          label="Tipo"
          name="type"
          options={[
            { label: "Clase grupal", value: "GROUP_CLASS" },
            { label: "Personalizado", value: "PERSONAL_TRAINING" },
            { label: "Evaluacion", value: "PHYSICAL_ASSESSMENT" },
            { label: "Bloqueo", value: "BLOCKED_TIME" }
          ]}
        />
        <Input label="Titulo" name="title" required />
        <Input label="Entrenador ID" name="trainerId" />
        <Input label="Cupos" name="capacity" type="number" />
        <Input label="Inicio" name="startsAt" type="datetime-local" required />
        <Input label="Fin" name="endsAt" type="datetime-local" required />
        <Input label="Notas" name="notes" />
        <div className="form-actions">
          <button type="submit">Crear evento</button>
        </div>
      </form>
      <Table columns={["Evento", "Tipo", "Inicio", "Cupos"]}>
        {items.map((item) => (
          <tr key={asText(item.id)}>
            <td>{asText(item.title)}</td>
            <td>{asText(item.type)}</td>
            <td>{asText(item.startsAt)}</td>
            <td>{asText(item.capacity)}</td>
          </tr>
        ))}
      </Table>
    </section>
  );
}

export function BookingsPage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const [message, setMessage] = useState<string | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!organization) return;
    const form = new FormData(event.currentTarget);
    await apiClient.post("/advanced/bookings", {
      organizationId: organization.id,
      scheduleEventId: getFormString(form, "scheduleEventId"),
      studentId: getFormString(form, "studentId"),
      status: getFormString(form, "status")
    });
    setMessage("Reserva registrada.");
    event.currentTarget.reset();
  }
  return (
    <section className="page-surface compact">
      <h1>Reservas</h1>
      <form className="stack" onSubmit={(event) => void submit(event)}>
        <Input label="Evento ID" name="scheduleEventId" required />
        <Input label="Alumno ID" name="studentId" required />
        <Select
          label="Estado"
          name="status"
          options={[
            { label: "Reservada", value: "RESERVED" },
            { label: "Lista espera", value: "WAITLISTED" },
            { label: "Confirmada", value: "CONFIRMED" },
            { label: "Cancelada", value: "CANCELLED" }
          ]}
        />
        <button type="submit">Crear reserva</button>
      </form>
      {message ? <p className="form-success">{message}</p> : null}
    </section>
  );
}

export function AssessmentsPage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const [items, setItems] = useState<AnyRecord[]>([]);
  useEffect(() => {
    if (organization)
      void apiClient
        .get<AnyRecord[]>(`/advanced/assessments?organizationId=${organization.id}`)
        .then(setItems);
  }, [organization]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!organization) return;
    const form = new FormData(event.currentTarget);
    const item = await apiClient.post<AnyRecord>("/advanced/assessments", {
      organizationId: organization.id,
      studentId: getFormString(form, "studentId"),
      weight: Number(getFormString(form, "weight")),
      height: Number(getFormString(form, "height")),
      bodyFat: Number(getFormString(form, "bodyFat")),
      muscleMass: Number(getFormString(form, "muscleMass")),
      circumferences: getFormString(form, "circumferences"),
      skinfolds: getFormString(form, "skinfolds"),
      observations: getFormString(form, "observations"),
      photoUrl: getFormString(form, "photoUrl")
    });
    setItems((current) => [item, ...current]);
    event.currentTarget.reset();
  }
  return (
    <section className="page-surface">
      <h1>Evaluaciones fisicas</h1>
      <form className="form-grid" onSubmit={(event) => void submit(event)}>
        <Input label="Alumno ID" name="studentId" required />
        <Input label="Peso" name="weight" type="number" />
        <Input label="Altura cm" name="height" type="number" />
        <Input label="Grasa %" name="bodyFat" type="number" />
        <Input label="Masa muscular" name="muscleMass" type="number" />
        <Input label="Circunferencias" name="circumferences" />
        <Input label="Pliegues" name="skinfolds" />
        <Input label="Foto" name="photoUrl" />
        <Input label="Observaciones" name="observations" />
        <div className="form-actions">
          <button type="submit">Registrar evaluacion</button>
        </div>
      </form>
      <Table columns={["Alumno", "Peso", "IMC", "Fecha"]}>
        {items.map((item) => (
          <tr key={asText(item.id)}>
            <td>{asText(item.studentId)}</td>
            <td>{asText(item.weight)}</td>
            <td>{asText(item.bmi)}</td>
            <td>{asText(item.assessedAt)}</td>
          </tr>
        ))}
      </Table>
    </section>
  );
}

export function NutritionPage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const [items, setItems] = useState<AnyRecord[]>([]);
  useEffect(() => {
    if (organization)
      void apiClient
        .get<AnyRecord[]>(`/advanced/nutrition-plans?organizationId=${organization.id}`)
        .then(setItems);
  }, [organization]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!organization) return;
    const form = new FormData(event.currentTarget);
    const item = await apiClient.post<AnyRecord>("/advanced/nutrition-plans", {
      organizationId: organization.id,
      trainerId: getFormString(form, "trainerId"),
      name: getFormString(form, "name"),
      objective: getFormString(form, "objective"),
      content: getFormString(form, "content")
    });
    setItems((current) => [item, ...current]);
    event.currentTarget.reset();
  }
  return (
    <section className="page-surface">
      <h1>Nutricion</h1>
      <form className="form-grid" onSubmit={(event) => void submit(event)}>
        <Input label="Nombre" name="name" required />
        <Input label="Entrenador/Nutricionista ID" name="trainerId" />
        <Input label="Objetivo" name="objective" />
        <Input label="Contenido" name="content" required />
        <div className="form-actions">
          <button type="submit">Crear plan alimentario</button>
        </div>
      </form>
      <Table columns={["Plan", "Objetivo", "Asignaciones"]}>
        {items.map((item) => (
          <tr key={asText(item.id)}>
            <td>{asText(item.name)}</td>
            <td>{asText(item.objective)}</td>
            <td>{Array.isArray(item.assignments) ? item.assignments.length : 0}</td>
          </tr>
        ))}
      </Table>
    </section>
  );
}

export function FilesPage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const [items, setItems] = useState<AnyRecord[]>([]);
  useEffect(() => {
    if (organization)
      void apiClient
        .get<AnyRecord[]>(`/advanced/files?organizationId=${organization.id}`)
        .then(setItems);
  }, [organization]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!organization) return;
    const form = new FormData(event.currentTarget);
    const item = await apiClient.post<AnyRecord>("/advanced/files", {
      organizationId: organization.id,
      studentId: getFormString(form, "studentId"),
      name: getFormString(form, "name"),
      fileType: getFormString(form, "fileType"),
      url: getFormString(form, "url"),
      visibility: getFormString(form, "visibility")
    });
    setItems((current) => [item, ...current]);
    event.currentTarget.reset();
  }
  return (
    <section className="page-surface">
      <h1>Archivos</h1>
      <form className="form-grid" onSubmit={(event) => void submit(event)}>
        <Input label="Nombre" name="name" required />
        <Input label="Tipo" name="fileType" required />
        <Input label="URL" name="url" required />
        <Input label="Alumno ID" name="studentId" />
        <Select
          label="Visibilidad"
          name="visibility"
          options={[
            { label: "Alumno", value: "STUDENT" },
            { label: "Interno", value: "INTERNAL" },
            { label: "Medico", value: "MEDICAL" }
          ]}
        />
        <div className="form-actions">
          <button type="submit">Registrar archivo</button>
        </div>
      </form>
      <Table columns={["Archivo", "Tipo", "Visibilidad"]}>
        {items.map((item) => (
          <tr key={asText(item.id)}>
            <td>{asText(item.name)}</td>
            <td>{asText(item.fileType)}</td>
            <td>{asText(item.visibility)}</td>
          </tr>
        ))}
      </Table>
    </section>
  );
}

export function AdvancedSimplePage({
  title,
  endpoint,
  fields
}: {
  title: string;
  endpoint: string;
  fields: string[];
}): React.ReactElement {
  const organization = useCurrentOrganization();
  const [items, setItems] = useState<AnyRecord[]>([]);
  useEffect(() => {
    if (organization)
      void apiClient
        .get<AnyRecord[]>(`${endpoint}?organizationId=${organization.id}`)
        .then((data) => setItems(Array.isArray(data) ? data : [data]));
  }, [organization, endpoint]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!organization) return;
    const form = new FormData(event.currentTarget);
    const payload: Record<string, string> = { organizationId: organization.id };
    for (const field of fields) payload[field] = getFormString(form, field);
    const item = await apiClient.post<AnyRecord>(endpoint, payload);
    setItems((current) => [item, ...current]);
    event.currentTarget.reset();
  }
  return (
    <section className="page-surface">
      <h1>{title}</h1>
      <form className="form-grid" onSubmit={(event) => void submit(event)}>
        {fields.map((field) => (
          <Input key={field} label={field} name={field} />
        ))}
        <div className="form-actions">
          <button type="submit">Guardar</button>
        </div>
      </form>
      <div className="metric-grid">
        {items.slice(0, 8).map((item) => (
          <Card key={asText(item.id) + asText(item.name)}>
            <strong>{asText(item.name ?? item.title ?? item.task ?? item.id)}</strong>
            <span>{asText(item.status ?? item.channel ?? item.level ?? item.message)}</span>
          </Card>
        ))}
      </div>
    </section>
  );
}
