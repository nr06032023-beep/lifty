import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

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
  if (typeof value === "number" || typeof value === "boolean" || typeof value === "bigint") {
    return value.toString();
  }
  return "-";
}

export function CommercialSitePage(): React.ReactElement {
  const [message, setMessage] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await apiClient.post("/launch/commercial-contacts", {
      gymName: getFormString(form, "gymName"),
      contactName: getFormString(form, "contactName"),
      email: getFormString(form, "email"),
      phone: getFormString(form, "phone"),
      message: getFormString(form, "message")
    });
    setMessage("Solicitud registrada. El equipo comercial puede continuar el seguimiento.");
    event.currentTarget.reset();
  }

  return (
    <section className="page-surface">
      <div className="page-header">
        <div>
          <h1>Lifty</h1>
          <p className="muted">El sistema operativo del gimnasio.</p>
        </div>
        <Link className="button-link" to="/register-gym">
          Registrar gimnasio
        </Link>
      </div>
      <div className="metric-grid">
        <Card>
          <strong>Gestion completa</strong>
          <span>Alumnos, entrenadores, membresias, asistencia y reportes.</span>
        </Card>
        <Card>
          <strong>Entrenamiento</strong>
          <span>Rutinas, progreso, PWA del alumno y panel del entrenador.</span>
        </Card>
        <Card>
          <strong>Sin limites artificiales</strong>
          <span>La licencia depende solo de una suscripcion activa.</span>
        </Card>
        <Card>
          <strong>Preparado para crecer</strong>
          <span>Multi-organizacion, sucursales, IA e integraciones.</span>
        </Card>
      </div>
      <form className="form-grid" onSubmit={(event) => void submit(event)}>
        <Input label="Gimnasio" name="gymName" required />
        <Input label="Contacto" name="contactName" required />
        <Input label="Email" name="email" required type="email" />
        <Input label="Telefono" name="phone" />
        <Input label="Mensaje" name="message" />
        <div className="form-actions">
          <button type="submit">Solicitar contacto</button>
        </div>
      </form>
      {message ? <p className="form-success">{message}</p> : null}
    </section>
  );
}

export function SubscriptionsPage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const [items, setItems] = useState<AnyRecord[]>([]);

  useEffect(() => {
    void apiClient.get<AnyRecord[]>("/launch/subscriptions").then(setItems);
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!organization) return;
    const form = new FormData(event.currentTarget);
    const subscription = await apiClient.post<AnyRecord>("/launch/subscriptions", {
      organizationId: organization.id,
      planName: getFormString(form, "planName"),
      status: getFormString(form, "status"),
      paymentStatus: getFormString(form, "paymentStatus"),
      supportNotes: getFormString(form, "supportNotes")
    });
    setItems((current) => [subscription, ...current]);
    event.currentTarget.reset();
  }

  return (
    <section className="page-surface">
      <h1>Suscripciones comerciales</h1>
      <form className="form-grid" onSubmit={(event) => void submit(event)}>
        <Input label="Plan" name="planName" required />
        <Select
          label="Estado"
          name="status"
          options={[
            { label: "Activa", value: "ACTIVE" },
            { label: "Suspendida", value: "SUSPENDED" },
            { label: "Cancelada", value: "CANCELLED" }
          ]}
        />
        <Select
          label="Pago"
          name="paymentStatus"
          options={[
            { label: "Pagado", value: "PAID" },
            { label: "Pendiente", value: "PENDING" },
            { label: "Fallido", value: "FAILED" }
          ]}
        />
        <Input label="Notas de soporte" name="supportNotes" />
        <div className="form-actions">
          <button type="submit">Guardar suscripcion</button>
        </div>
      </form>
      <Table columns={["Organizacion", "Plan", "Estado", "Pago"]}>
        {items.map((item) => (
          <tr key={asText(item.id)}>
            <td>
              {asText((item.organization as AnyRecord | undefined)?.name ?? item.organizationId)}
            </td>
            <td>{asText(item.planName)}</td>
            <td>{asText(item.status)}</td>
            <td>{asText(item.paymentStatus)}</td>
          </tr>
        ))}
      </Table>
    </section>
  );
}

export function OnboardingPage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const [progress, setProgress] = useState<AnyRecord | null>(null);

  useEffect(() => {
    if (organization) {
      void apiClient
        .get<AnyRecord | null>(`/launch/onboarding/${organization.id}`)
        .then(setProgress);
    }
  }, [organization]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!organization) return;
    const form = new FormData(event.currentTarget);
    const next = await apiClient.post<AnyRecord>("/launch/onboarding", {
      organizationId: organization.id,
      status: getFormString(form, "status"),
      welcomeCompleted: form.has("welcomeCompleted"),
      adminCreated: form.has("adminCreated"),
      gymConfigured: form.has("gymConfigured"),
      trainersInvited: form.has("trainersInvited"),
      employeesInvited: form.has("employeesInvited"),
      recommendedSetupCompleted: form.has("recommendedSetupCompleted"),
      notes: getFormString(form, "notes")
    });
    setProgress(next);
  }

  return (
    <section className="page-surface">
      <h1>Onboarding de gimnasios</h1>
      <form className="form-grid" onSubmit={(event) => void submit(event)}>
        <Select
          label="Estado"
          name="status"
          options={[
            { label: "En progreso", value: "IN_PROGRESS" },
            { label: "Completado", value: "COMPLETED" },
            { label: "Bloqueado", value: "BLOCKED" }
          ]}
        />
        {[
          "welcomeCompleted",
          "adminCreated",
          "gymConfigured",
          "trainersInvited",
          "employeesInvited",
          "recommendedSetupCompleted"
        ].map((field) => (
          <label key={field}>
            <input defaultChecked={Boolean(progress?.[field])} name={field} type="checkbox" />
            {field}
          </label>
        ))}
        <Input label="Notas" name="notes" />
        <div className="form-actions">
          <button type="submit">Actualizar onboarding</button>
        </div>
      </form>
      {progress ? (
        <Card>{asText(progress)}</Card>
      ) : (
        <p className="muted">Sin progreso registrado.</p>
      )}
    </section>
  );
}

export function HelpCenterPage(): React.ReactElement {
  const [items, setItems] = useState<AnyRecord[]>([]);

  useEffect(() => {
    void apiClient.get<AnyRecord[]>("/launch/help/articles").then(setItems);
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const article = await apiClient.post<AnyRecord>("/launch/help/articles", {
      role: getFormString(form, "role"),
      category: getFormString(form, "category"),
      title: getFormString(form, "title"),
      content: getFormString(form, "content"),
      videoUrl: getFormString(form, "videoUrl")
    });
    setItems((current) => [article, ...current]);
    event.currentTarget.reset();
  }

  return (
    <section className="page-surface">
      <h1>Centro de ayuda</h1>
      <form className="form-grid" onSubmit={(event) => void submit(event)}>
        <Input label="Rol" name="role" required />
        <Input label="Categoria" name="category" required />
        <Input label="Titulo" name="title" required />
        <Input label="Contenido" name="content" required />
        <Input label="Video URL" name="videoUrl" />
        <div className="form-actions">
          <button type="submit">Publicar articulo</button>
        </div>
      </form>
      <div className="metric-grid">
        {items.map((item) => (
          <Card key={asText(item.id)}>
            <strong>{asText(item.title)}</strong>
            <span>
              {asText(item.role)} / {asText(item.category)}
            </span>
          </Card>
        ))}
      </div>
    </section>
  );
}

export function ReleaseReadinessPage(): React.ReactElement {
  const [readiness, setReadiness] = useState<AnyRecord | null>(null);
  const [validations, setValidations] = useState<AnyRecord[]>([]);
  const [releaseNotes, setReleaseNotes] = useState<AnyRecord[]>([]);

  useEffect(() => {
    void apiClient.get<AnyRecord>("/launch/readiness").then(setReadiness);
    void apiClient.get<AnyRecord[]>("/launch/validation").then(setValidations);
    void apiClient.get<AnyRecord[]>("/launch/release-notes").then(setReleaseNotes);
  }, []);

  async function submitValidation(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const validation = await apiClient.post<AnyRecord>("/launch/validation", {
      area: getFormString(form, "area"),
      name: getFormString(form, "name"),
      status: getFormString(form, "status"),
      severity: getFormString(form, "severity"),
      notes: getFormString(form, "notes")
    });
    setValidations((current) => [validation, ...current]);
    event.currentTarget.reset();
  }

  async function submitRelease(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const release = await apiClient.post<AnyRecord>("/launch/release-notes", {
      version: getFormString(form, "version"),
      title: getFormString(form, "title"),
      notes: getFormString(form, "notes"),
      published: form.has("published")
    });
    setReleaseNotes((current) => [release, ...current]);
    event.currentTarget.reset();
  }

  return (
    <section className="page-surface">
      <h1>Preparacion de lanzamiento</h1>
      <div className="metric-grid">
        <Card>
          <strong>Entorno</strong>
          <span>{asText(readiness?.environment)}</span>
        </Card>
        <Card>
          <strong>Checks</strong>
          <span>{Array.isArray(readiness?.checks) ? readiness.checks.length : 0}</span>
        </Card>
        <Card>
          <strong>Validaciones</strong>
          <span>{validations.length}</span>
        </Card>
        <Card>
          <strong>Releases</strong>
          <span>{releaseNotes.length}</span>
        </Card>
      </div>
      <form className="form-grid" onSubmit={(event) => void submitValidation(event)}>
        <Input label="Area" name="area" required />
        <Input label="Validacion" name="name" required />
        <Select
          label="Estado"
          name="status"
          options={[
            { label: "Pendiente", value: "PENDING" },
            { label: "Aprobado", value: "PASSED" },
            { label: "Fallido", value: "FAILED" }
          ]}
        />
        <Select
          label="Severidad"
          name="severity"
          options={[
            { label: "Critica", value: "CRITICAL" },
            { label: "Alta", value: "HIGH" },
            { label: "Media", value: "MEDIUM" },
            { label: "Baja", value: "LOW" }
          ]}
        />
        <Input label="Notas" name="notes" />
        <div className="form-actions">
          <button type="submit">Registrar validacion</button>
        </div>
      </form>
      <form className="form-grid" onSubmit={(event) => void submitRelease(event)}>
        <Input label="Version" name="version" required />
        <Input label="Titulo" name="title" required />
        <Input label="Notas" name="notes" required />
        <label>
          <input name="published" type="checkbox" />
          Publicada
        </label>
        <div className="form-actions">
          <button type="submit">Guardar release</button>
        </div>
      </form>
      <Table columns={["Area", "Validacion", "Estado", "Severidad"]}>
        {validations.map((item) => (
          <tr key={asText(item.id)}>
            <td>{asText(item.area)}</td>
            <td>{asText(item.name)}</td>
            <td>{asText(item.status)}</td>
            <td>{asText(item.severity)}</td>
          </tr>
        ))}
      </Table>
    </section>
  );
}
