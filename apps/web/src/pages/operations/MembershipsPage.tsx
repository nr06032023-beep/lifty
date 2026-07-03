import type { FormEvent } from "react";
import { useMemo, useEffect, useState } from "react";

import { Input } from "../../shared/components/Input";
import { Table } from "../../shared/components/Table";
import { getFormString } from "../../shared/forms/form-data";
import { apiClient } from "../../shared/http/http-client";
import type { StudentMembership } from "./operations-types";
import { useCurrentOrganization } from "./use-current-organization";

const WEEK_IN_MS = 7 * 24 * 60 * 60 * 1000;

type PagedMemberships = { data: StudentMembership[]; total: number; page: number; limit: number };

export function MembershipsPage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const [memberships, setMemberships] = useState<StudentMembership[]>([]);

  useEffect(() => {
    if (!organization) return;

    void apiClient
      .get<PagedMemberships>(`/operations/student-memberships?organizationId=${organization.id}`)
      .then((result) => setMemberships(result.data));
  }, [organization]);

  const expiringSoon = useMemo(() => {
    const now = Date.now();
    return memberships
      .filter((membership) => {
        const expiresAt = new Date(membership.expiresAt).getTime();
        return expiresAt >= now && expiresAt - now <= WEEK_IN_MS;
      })
      .sort((a, b) => new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime());
  }, [memberships]);

  const usedPlans = useMemo(
    () => new Set(memberships.map((item) => item.plan?.id).filter(Boolean)).size,
    [memberships]
  );

  async function create(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!organization) return;

    const form = new FormData(event.currentTarget);
    const membership = await apiClient.post<StudentMembership>("/operations/student-memberships", {
      organizationId: organization.id,
      studentId: getFormString(form, "studentId"),
      planId: getFormString(form, "planId"),
      startsAt: getFormString(form, "startsAt"),
      expiresAt: getFormString(form, "expiresAt")
    });

    setMemberships((items) => [membership, ...items]);
    event.currentTarget.reset();
  }

  return (
    <section className="page-surface">
      <div className="surface-hero">
        <p className="section-kicker">Revenue activo</p>
        <div className="page-header">
          <div>
            <h1>Membresias</h1>
            <p className="section-copy">
              Altas, vigencias y estados de pago organizados para seguimiento comercial diario.
            </p>
          </div>
        </div>
      </div>

      <div className="kpi-grid">
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">payments</span>
            <span className="kpi-trend">Total</span>
          </div>
          <div>
            <p className="kpi-label">Membresias</p>
            <p className="kpi-value">{memberships.length}</p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">check_circle</span>
            <span className="kpi-trend">Activas</span>
          </div>
          <div>
            <p className="kpi-label">En curso</p>
            <p className="kpi-value">
              {memberships.filter((membership) => membership.status === "ACTIVE").length}
            </p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">schedule</span>
            <span className="kpi-trend">7 dias</span>
          </div>
          <div>
            <p className="kpi-label">Vencen pronto</p>
            <p className="kpi-value">{expiringSoon.length}</p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">sell</span>
            <span className="kpi-trend">Planes</span>
          </div>
          <div>
            <p className="kpi-label">Planes usados</p>
            <p className="kpi-value">{usedPlans}</p>
          </div>
        </article>
      </div>

      <section className="table-panel">
        <div className="data-toolbar">
          <span className="chip active">{memberships.length} registros</span>
          <span className="muted">Membresias cargadas desde operaciones.</span>
        </div>
        <Table columns={["Alumno", "Plan", "Vence", "Estado"]}>
          {memberships.map((item) => (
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
              <td>{item.plan?.name ?? "Plan sin datos"}</td>
              <td>{item.expiresAt ? item.expiresAt.slice(0, 10) : "-"}</td>
              <td>
                <span className="badge">{item.status}</span>
              </td>
            </tr>
          ))}
        </Table>
      </section>

      <section className="glass-panel">
        <div className="panel-header">
          <h2>Vencimientos proximos</h2>
          <span className="chip active">7 dias</span>
        </div>
        {expiringSoon.length ? (
          <ul className="timeline">
            {expiringSoon.slice(0, 5).map((item) => (
              <li key={item.id}>
                <strong>
                  {item.student
                    ? `${item.student.firstName} ${item.student.lastName}`
                    : "Alumno sin datos"}
                </strong>
                <span className="muted">
                  {item.plan?.name ?? "Plan sin datos"} - vence{" "}
                  {item.expiresAt ? item.expiresAt.slice(0, 10) : "-"}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">No hay vencimientos registrados para los proximos 7 dias.</p>
        )}
      </section>

      <details className="quick-form">
        <summary>Nueva inscripcion</summary>
        <form className="form-grid" onSubmit={(event) => void create(event)}>
          <Input label="Alumno ID" name="studentId" required />
          <Input label="Plan ID" name="planId" required />
          <Input label="Inicio" name="startsAt" type="date" required />
          <Input label="Vencimiento" name="expiresAt" type="date" required />
          <div className="form-actions">
            <button type="submit">Inscribir</button>
          </div>
        </form>
      </details>
    </section>
  );
}
