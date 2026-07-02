import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { getFormString } from "../shared/forms/form-data";
import { apiClient } from "../shared/http/http-client";

type Organization = {
  id: string;
  name: string;
  slug: string;
  status: string;
  timezone: string;
  currency: string;
  language: string;
  logoUrl?: string | null;
  fiscalName?: string | null;
  fiscalId?: string | null;
  fiscalAddress?: string | null;
};

export function OrganizationSettingsPage(): React.ReactElement {
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [status, setStatus] = useState<"idle" | "saved" | "error">("idle");

  useEffect(() => {
    void apiClient
      .get<Organization[]>("/core/organizations")
      .then((organizations) => setOrganization(organizations.at(0) ?? null))
      .catch(() => setStatus("error"));
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    if (!organization) {
      return;
    }

    const form = new FormData(event.currentTarget);

    try {
      const updated = await apiClient.patch<Organization>(
        `/core/organizations/${organization.id}`,
        {
          name: getFormString(form, "name"),
          status: getFormString(form, "status"),
          timezone: getFormString(form, "timezone"),
          currency: getFormString(form, "currency"),
          language: getFormString(form, "language"),
          logoUrl: getFormString(form, "logoUrl"),
          fiscalName: getFormString(form, "fiscalName"),
          fiscalId: getFormString(form, "fiscalId"),
          fiscalAddress: getFormString(form, "fiscalAddress")
        }
      );

      setOrganization(updated);
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }

  if (!organization) {
    return (
      <section className="page-surface compact">
        <h1>Configuracion del gimnasio</h1>
        <p className="muted">Todavia no hay una organizacion disponible.</p>
      </section>
    );
  }

  const currency = organization.currency || "-";
  const language = organization.language || "-";
  const timezone = organization.timezone || "-";
  const hasIdentity = Boolean(organization.name && organization.slug);
  const hasFiscalData = Boolean(
    organization.fiscalName && organization.fiscalId && organization.fiscalAddress
  );
  const hasLocalPreferences = Boolean(organization.currency && organization.language);

  return (
    <section className="page-surface">
      <div className="surface-hero">
        <p className="section-kicker">Configuracion</p>
        <div className="page-header">
          <div>
            <h1>Configuracion del gimnasio</h1>
            <p className="section-copy">
              Identidad, datos fiscales y preferencias base del tenant en una superficie de control.
            </p>
          </div>
        </div>
      </div>
      <div className="kpi-grid">
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">apartment</span>
            <span className="kpi-trend">Tenant</span>
          </div>
          <div>
            <p className="kpi-label">Organizacion</p>
            <p className="kpi-value">1</p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">verified</span>
            <span className="kpi-trend">{organization.status}</span>
          </div>
          <div>
            <p className="kpi-label">Estado</p>
            <p className="kpi-value">{organization.status === "ACTIVE" ? "ON" : "OFF"}</p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">payments</span>
            <span className="kpi-trend">Local</span>
          </div>
          <div>
            <p className="kpi-label">Moneda</p>
            <p className="kpi-value">{currency}</p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">language</span>
            <span className="kpi-trend">{language}</span>
          </div>
          <div>
            <p className="kpi-label">Idioma</p>
            <p className="kpi-value">{language.slice(0, 2).toUpperCase()}</p>
          </div>
        </article>
      </div>

      <div className="insight-grid">
        <section className="glass-panel">
          <div className="panel-header">
            <h2>{organization.name}</h2>
            <span className="chip active">{organization.slug}</span>
          </div>
          <dl className="detail-list">
            <dt>Zona horaria</dt>
            <dd>{timezone}</dd>
            <dt>Razon fiscal</dt>
            <dd>{organization.fiscalName ?? "-"}</dd>
            <dt>Identificacion fiscal</dt>
            <dd>{organization.fiscalId ?? "-"}</dd>
            <dt>Direccion fiscal</dt>
            <dd>{organization.fiscalAddress ?? "-"}</dd>
          </dl>
        </section>
        <section className="glass-panel">
          <div className="panel-header">
            <h2>Checklist</h2>
          </div>
          <ul className="timeline">
            <li>
              <strong>Identidad base</strong>
              <span className="muted">
                {hasIdentity ? "Nombre y slug configurados." : "Falta nombre o slug."}
              </span>
            </li>
            <li>
              <strong>Datos fiscales</strong>
              <span className="muted">
                {hasFiscalData ? "Completos para facturacion." : "Pendientes o incompletos."}
              </span>
            </li>
            <li>
              <strong>Preferencias locales</strong>
              <span className="muted">
                {hasLocalPreferences ? "Moneda e idioma definidos." : "Falta moneda o idioma."}
              </span>
            </li>
          </ul>
          {status === "saved" ? <p className="form-success">Configuracion actualizada.</p> : null}
          {status === "error" ? (
            <p className="form-error">No pudimos cargar o guardar la configuracion.</p>
          ) : null}
        </section>
      </div>

      <details className="quick-form">
        <summary>Editar configuracion</summary>
        <form className="form-grid" onSubmit={(event) => void handleSubmit(event)}>
          <label>
            Nombre
            <input name="name" defaultValue={organization.name} required />
          </label>
          <label>
            Estado
            <select name="status" defaultValue={organization.status}>
              <option value="ACTIVE">Activo</option>
              <option value="INACTIVE">Inactivo</option>
              <option value="SUSPENDED">Suspendido</option>
              <option value="ARCHIVED">Archivado</option>
            </select>
          </label>
          <label>
            Zona horaria
            <input name="timezone" defaultValue={organization.timezone} required />
          </label>
          <label>
            Moneda
            <input name="currency" defaultValue={organization.currency} maxLength={3} required />
          </label>
          <label>
            Idioma
            <input name="language" defaultValue={organization.language} required />
          </label>
          <label>
            Logo
            <input name="logoUrl" defaultValue={organization.logoUrl ?? ""} />
          </label>
          <label>
            Razon fiscal
            <input name="fiscalName" defaultValue={organization.fiscalName ?? ""} />
          </label>
          <label>
            Identificacion fiscal
            <input name="fiscalId" defaultValue={organization.fiscalId ?? ""} />
          </label>
          <label className="wide">
            Direccion fiscal
            <input name="fiscalAddress" defaultValue={organization.fiscalAddress ?? ""} />
          </label>
          <div className="form-actions">
            <button type="submit">Guardar cambios</button>
          </div>
        </form>
      </details>
    </section>
  );
}
