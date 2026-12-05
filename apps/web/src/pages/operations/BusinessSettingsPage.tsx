import type { FormEvent } from "react";
import { useEffect, useState } from "react";

import { Input } from "../../shared/components/Input";
import { Loader } from "../../shared/components/Loader";
import { getFormString } from "../../shared/forms/form-data";
import { apiClient } from "../../shared/http/http-client";
import { useCurrentOrganization } from "./use-current-organization";

type BusinessSettings = {
  openingHours?: string | null;
  membershipPolicies?: string | null;
  attendanceSettings?: string | null;
  fiscalData?: string | null;
  currency: string;
  language: string;
  generalPreferences?: string | null;
};

export function BusinessSettingsPage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const [message, setMessage] = useState<string | null>(null);
  const [settings, setSettings] = useState<BusinessSettings | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!organization) return;
    void apiClient
      .get<BusinessSettings | null>(
        `/operations/business-settings?organizationId=${organization.id}`
      )
      .then((result) => setSettings(result))
      .finally(() => setLoaded(true));
  }, [organization]);

  async function save(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!organization) return;
    const form = new FormData(event.currentTarget);
    const saved = await apiClient.post<BusinessSettings>("/operations/business-settings", {
      organizationId: organization.id,
      openingHours: getFormString(form, "openingHours") || undefined,
      membershipPolicies: getFormString(form, "membershipPolicies") || undefined,
      attendanceSettings: getFormString(form, "attendanceSettings") || undefined,
      fiscalData: getFormString(form, "fiscalData") || undefined,
      currency: getFormString(form, "currency"),
      language: getFormString(form, "language"),
      generalPreferences: getFormString(form, "generalPreferences") || undefined
    });
    setSettings(saved);
    setMessage("Configuracion guardada.");
  }

  return (
    <section className="page-surface">
      <h1>Configuracion del negocio</h1>
      {!loaded ? (
        <Loader />
      ) : (
        <form
          className="form-grid"
          key={settings ? "loaded" : "empty"}
          onSubmit={(event) => void save(event)}
        >
          <Input label="Horarios" name="openingHours" defaultValue={settings?.openingHours ?? ""} />
          <Input
            label="Politicas de membresias"
            name="membershipPolicies"
            defaultValue={settings?.membershipPolicies ?? ""}
          />
          <Input
            label="Configuracion de asistencia"
            name="attendanceSettings"
            defaultValue={settings?.attendanceSettings ?? ""}
          />
          <Input
            label="Datos fiscales"
            name="fiscalData"
            defaultValue={settings?.fiscalData ?? ""}
          />
          <Input
            label="Moneda"
            name="currency"
            defaultValue={settings?.currency ?? "ARS"}
            required
          />
          <Input
            label="Idioma"
            name="language"
            defaultValue={settings?.language ?? "es"}
            required
          />
          <Input
            label="Preferencias generales"
            name="generalPreferences"
            defaultValue={settings?.generalPreferences ?? ""}
          />
          <div className="form-actions">
            <button type="submit">Guardar</button>
          </div>
        </form>
      )}
      {message ? <p className="form-success">{message}</p> : null}
    </section>
  );
}
