import type { FormEvent } from "react";
import { useState } from "react";

import { Input } from "../../shared/components/Input";
import { getFormString } from "../../shared/forms/form-data";
import { apiClient } from "../../shared/http/http-client";
import { useCurrentOrganization } from "./use-current-organization";

export function BusinessSettingsPage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const [message, setMessage] = useState<string | null>(null);
  async function save(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!organization) return;
    const form = new FormData(event.currentTarget);
    await apiClient.post("/operations/business-settings", {
      organizationId: organization.id,
      openingHours: getFormString(form, "openingHours"),
      membershipPolicies: getFormString(form, "membershipPolicies"),
      attendanceSettings: getFormString(form, "attendanceSettings"),
      fiscalData: getFormString(form, "fiscalData"),
      currency: getFormString(form, "currency"),
      language: getFormString(form, "language"),
      generalPreferences: getFormString(form, "generalPreferences")
    });
    setMessage("Configuracion guardada.");
  }
  return (
    <section className="page-surface">
      <h1>Configuracion del negocio</h1>
      <form className="form-grid" onSubmit={(event) => void save(event)}>
        <Input label="Horarios" name="openingHours" />
        <Input label="Politicas de membresias" name="membershipPolicies" />
        <Input label="Configuracion de asistencia" name="attendanceSettings" />
        <Input label="Datos fiscales" name="fiscalData" />
        <Input label="Moneda" name="currency" defaultValue="ARS" required />
        <Input label="Idioma" name="language" defaultValue="es" required />
        <Input label="Preferencias generales" name="generalPreferences" />
        <div className="form-actions">
          <button type="submit">Guardar</button>
        </div>
      </form>
      {message ? <p className="form-success">{message}</p> : null}
    </section>
  );
}
