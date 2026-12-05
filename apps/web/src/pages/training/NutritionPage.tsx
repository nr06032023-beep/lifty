import type { FormEvent } from "react";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { Badge } from "../../shared/components/Badge";
import { EmptyState } from "../../shared/components/EmptyState";
import { EntitySelect } from "../../shared/components/EntitySelect";
import { KpiCard } from "../../shared/components/KpiCard";
import { MemberCell } from "../../shared/components/MemberCell";
import { Modal } from "../../shared/components/Modal";
import { Table } from "../../shared/components/Table";
import { apiClient } from "../../shared/http/http-client";
import { useCurrentOrganization } from "../operations/use-current-organization";

type StudentNutritionRow = {
  id: string;
  firstName: string;
  lastName: string;
  email?: string | null;
  status: string;
  assignment: {
    id: string;
    nutritionPlanId: string;
    planName: string;
    startsAt: string;
  } | null;
};

type PlanOption = { id: string; name: string; objective?: string | null };

/**
 * Sección Nutrición centrada en el alumno: cada alumno con su plan de
 * alimentación asignado. Los planes se crean/editan en "Gestionar planes".
 */
export function NutritionPage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const [rows, setRows] = useState<StudentNutritionRow[]>([]);
  const [changeFor, setChangeFor] = useState<StudentNutritionRow | null>(null);
  const [plans, setPlans] = useState<PlanOption[]>([]);
  const [selectedPlan, setSelectedPlan] = useState("");
  const [search, setSearch] = useState("");

  const reload = useCallback(() => {
    if (!organization) return;
    void apiClient
      .get<StudentNutritionRow[]>(`/training/student-nutrition?organizationId=${organization.id}`)
      .then(setRows);
  }, [organization]);

  useEffect(() => {
    reload();
  }, [reload]);

  useEffect(() => {
    if (!changeFor || !organization) return;
    void apiClient
      .get<{ data: PlanOption[] }>(
        `/training/nutrition-plans?organizationId=${organization.id}&limit=200`
      )
      .then((result) => setPlans(result.data));
  }, [changeFor, organization]);

  const filtered = rows.filter((row) =>
    `${row.firstName} ${row.lastName}`.toLowerCase().includes(search.trim().toLowerCase())
  );
  const withPlan = rows.filter((row) => row.assignment).length;

  async function assignPlan(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!organization || !changeFor || !selectedPlan) return;
    await apiClient.post("/training/nutrition-assignments", {
      organizationId: organization.id,
      nutritionPlanId: selectedPlan,
      studentId: changeFor.id
    });
    setChangeFor(null);
    setSelectedPlan("");
    reload();
  }

  async function removePlan(row: StudentNutritionRow): Promise<void> {
    if (!organization || !row.assignment) return;
    await apiClient.patch(`/training/nutrition-assignments/${row.assignment.id}`, {
      organizationId: organization.id,
      status: "CANCELLED"
    });
    reload();
  }

  return (
    <section className="page-surface">
      <div className="surface-hero">
        <p className="section-kicker">Alimentacion</p>
        <div className="page-header">
          <div>
            <h1>Nutricion</h1>
            <p className="section-copy">
              Cada alumno con su plan de alimentacion. El alumno lo ve en su portal, comida por
              comida.
            </p>
          </div>
          <div className="action-row">
            <input
              placeholder="Buscar alumno"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <Link className="button-link secondary" to="/nutrition/manage">
              Gestionar planes
            </Link>
            <Link className="button-link" to="/nutrition/manage">
              Crear plan
            </Link>
          </div>
        </div>
      </div>

      <div className="kpi-grid">
        <KpiCard icon="groups" trend="Activos" label="Alumnos" value={rows.length} />
        <KpiCard icon="restaurant" trend="Cubiertos" label="Con plan" value={withPlan} />
        <KpiCard
          icon="no_meals"
          trend="Pendientes"
          label="Sin plan"
          value={rows.length - withPlan}
        />
        <KpiCard
          icon="percent"
          trend="Cobertura"
          label="% con plan"
          value={rows.length ? `${Math.round((withPlan / rows.length) * 100)}%` : "0%"}
        />
      </div>

      <section className="table-panel">
        {filtered.length === 0 ? (
          <EmptyState
            title="No hay alumnos para mostrar"
            description="Crea alumnos desde la seccion Alumnos y asignales un plan de alimentacion desde aca."
          />
        ) : (
          <Table columns={["Alumno", "Plan asignado", "Desde", "Acciones"]}>
            {filtered.map((row) => (
              <tr key={row.id}>
                <td>
                  <Link to={`/students/${row.id}`}>
                    <MemberCell
                      firstName={row.firstName}
                      lastName={row.lastName}
                      {...(row.email ? { subtitle: row.email } : {})}
                    />
                  </Link>
                </td>
                <td>
                  {row.assignment ? (
                    <strong>{row.assignment.planName}</strong>
                  ) : (
                    <Badge>Sin plan</Badge>
                  )}
                </td>
                <td>
                  {row.assignment
                    ? new Date(row.assignment.startsAt).toLocaleDateString("es-AR")
                    : "-"}
                </td>
                <td>
                  <div className="subtle-actions">
                    <button type="button" onClick={() => setChangeFor(row)}>
                      {row.assignment ? "Cambiar" : "Asignar"}
                    </button>
                    {row.assignment ? (
                      <>
                        <Link
                          className="button-link secondary"
                          to={`/nutrition/manage?open=${row.assignment.nutritionPlanId}`}
                        >
                          Editar plan
                        </Link>
                        <button type="button" onClick={() => void removePlan(row)}>
                          Quitar
                        </button>
                      </>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </section>

      <Modal
        title={changeFor ? `Plan para ${changeFor.firstName} ${changeFor.lastName}` : "Elegir plan"}
        open={changeFor !== null}
        onClose={() => setChangeFor(null)}
      >
        <form className="form-grid" onSubmit={(event) => void assignPlan(event)}>
          <EntitySelect
            label="Plan de alimentacion"
            options={plans.map((plan) => ({
              id: plan.id,
              label: plan.name,
              ...(plan.objective ? { hint: plan.objective } : {})
            }))}
            value={selectedPlan}
            onChange={setSelectedPlan}
            required
          />
          <p className="section-copy">El plan activo anterior queda cancelado automaticamente.</p>
          <div className="form-actions">
            <button type="submit" disabled={!selectedPlan}>
              Asignar plan
            </button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
