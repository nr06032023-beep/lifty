import type { FormEvent } from "react";
import { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { EmptyState } from "../../shared/components/EmptyState";
import { EntitySelect } from "../../shared/components/EntitySelect";
import { Input } from "../../shared/components/Input";
import { KpiCard } from "../../shared/components/KpiCard";
import { Modal } from "../../shared/components/Modal";
import { Select } from "../../shared/components/Select";
import { getFormString } from "../../shared/forms/form-data";
import { apiClient } from "../../shared/http/http-client";
import type { Student } from "../operations/operations-types";
import { useCurrentOrganization } from "../operations/use-current-organization";
import type {
  NutritionMealDetail,
  NutritionPlanDetail,
  NutritionVersionDetail
} from "./nutrition-shared";
import { DAY_NAMES, sumMacros } from "./nutrition-shared";

type PlanListItem = NutritionPlanDetail & {
  assignments?: Array<{ id: string; studentId: string }>;
};

const DAY_FILTERS: Array<{ label: string; value: number | null }> = [
  { label: "Todos los dias", value: null },
  { label: "Lunes", value: 1 },
  { label: "Martes", value: 2 },
  { label: "Miercoles", value: 3 },
  { label: "Jueves", value: 4 },
  { label: "Viernes", value: 5 },
  { label: "Sabado", value: 6 },
  { label: "Domingo", value: 7 }
];

/**
 * Builder de planes de alimentación, calcado del patrón del builder de
 * rutinas: lista de planes, editor por comidas (día por día) con alimentos y
 * macros, y totales diarios contra los objetivos del plan.
 */
export function NutritionBuilderPage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const [plans, setPlans] = useState<PlanListItem[]>([]);
  const [openPlanId, setOpenPlanId] = useState<string | null>(null);
  const [openVersion, setOpenVersion] = useState<NutritionVersionDetail | null>(null);
  const [dayFilter, setDayFilter] = useState<number | null>(null);

  const [assignPlanId, setAssignPlanId] = useState<string | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [feedback, setFeedback] = useState("");

  const [searchParams] = useSearchParams();
  const pendingOpenId = searchParams.get("open");
  const [autoOpened, setAutoOpened] = useState(false);

  const reloadPlans = useCallback(() => {
    if (!organization) return;
    void apiClient
      .get<{ data: PlanListItem[] }>(
        `/training/nutrition-plans?organizationId=${organization.id}&limit=200`
      )
      .then((result) => setPlans(result.data));
  }, [organization]);

  useEffect(() => {
    reloadPlans();
  }, [reloadPlans]);

  useEffect(() => {
    if (!assignPlanId || !organization) return;
    void apiClient
      .get<{ data: Student[] }>(
        `/operations/students?organizationId=${organization.id}&status=ACTIVE&limit=200`
      )
      .then((result) => setStudents(result.data));
  }, [assignPlanId, organization]);

  async function refreshOpenPlan(planId: string): Promise<void> {
    if (!organization) return;
    const plan = await apiClient.get<NutritionPlanDetail>(
      `/training/nutrition-plans/${planId}?organizationId=${organization.id}`
    );
    setOpenVersion(plan.versions.at(0) ?? null);
  }

  async function openPlan(plan: PlanListItem): Promise<void> {
    if (openPlanId === plan.id) {
      setOpenPlanId(null);
      setOpenVersion(null);
      return;
    }
    setOpenPlanId(plan.id);
    setOpenVersion(null);
    await refreshOpenPlan(plan.id);
  }

  useEffect(() => {
    if (autoOpened || !pendingOpenId || plans.length === 0) return;
    const plan = plans.find((item) => item.id === pendingOpenId);
    if (!plan) return;
    setAutoOpened(true);
    void openPlan(plan);
  }, [autoOpened, pendingOpenId, plans]);

  async function createPlan(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!organization) return;
    const form = new FormData(event.currentTarget);
    const numeric = (name: string): number | undefined => {
      const value = getFormString(form, name);
      return value ? Number(value) : undefined;
    };
    const plan = await apiClient.post<NutritionPlanDetail>("/training/nutrition-plans", {
      organizationId: organization.id,
      name: getFormString(form, "name"),
      objective: getFormString(form, "objective") || undefined,
      targetCalories: numeric("targetCalories"),
      targetProteinG: numeric("targetProteinG"),
      targetCarbsG: numeric("targetCarbsG"),
      targetFatG: numeric("targetFatG")
    });
    event.currentTarget.reset();
    reloadPlans();
    setOpenPlanId(plan.id);
    setOpenVersion(plan.versions.at(0) ?? null);
  }

  async function addMeal(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!openVersion || !openPlanId) return;
    const form = new FormData(event.currentTarget);
    await apiClient.post(`/training/nutrition-versions/${openVersion.id}/meals`, {
      ...(dayFilter !== null ? { dayOfWeek: dayFilter } : {}),
      name: getFormString(form, "name"),
      time: getFormString(form, "time") || undefined,
      notes: getFormString(form, "notes") || undefined
    });
    event.currentTarget.reset();
    await refreshOpenPlan(openPlanId);
  }

  async function removeMeal(mealId: string): Promise<void> {
    if (!openPlanId) return;
    await apiClient.delete(`/training/nutrition-meals/${mealId}`);
    await refreshOpenPlan(openPlanId);
  }

  async function addItem(mealId: string, event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!openPlanId) return;
    const form = new FormData(event.currentTarget);
    const numeric = (name: string): number | undefined => {
      const value = getFormString(form, name);
      return value ? Number(value) : undefined;
    };
    await apiClient.post(`/training/nutrition-meals/${mealId}/items`, {
      foodName: getFormString(form, "foodName"),
      quantity: numeric("quantity"),
      unit: getFormString(form, "unit") || undefined,
      calories: numeric("calories"),
      proteinG: numeric("proteinG"),
      carbsG: numeric("carbsG"),
      fatG: numeric("fatG")
    });
    event.currentTarget.reset();
    await refreshOpenPlan(openPlanId);
  }

  async function removeItem(itemId: string): Promise<void> {
    if (!openPlanId) return;
    await apiClient.delete(`/training/nutrition-items/${itemId}`);
    await refreshOpenPlan(openPlanId);
  }

  async function assignToStudent(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!organization || !assignPlanId || !selectedStudentId) return;
    await apiClient.post("/training/nutrition-assignments", {
      organizationId: organization.id,
      nutritionPlanId: assignPlanId,
      studentId: selectedStudentId
    });
    const student = students.find((item) => item.id === selectedStudentId);
    setFeedback(
      student ? `Plan asignado a ${student.firstName} ${student.lastName}.` : "Plan asignado."
    );
    setAssignPlanId(null);
    setSelectedStudentId("");
  }

  const visibleMeals =
    openVersion?.meals.filter((meal) =>
      dayFilter === null ? meal.dayOfWeek == null : meal.dayOfWeek === dayFilter
    ) ?? [];
  // Total del día = comidas del día seleccionado + las de "todos los días".
  const dayTotals = openVersion
    ? sumMacros(
        openVersion.meals.filter((meal) => meal.dayOfWeek == null || meal.dayOfWeek === dayFilter)
      )
    : null;

  return (
    <section className="page-surface">
      <div className="surface-hero">
        <p className="section-kicker">Alimentacion</p>
        <div className="page-header">
          <div>
            <h1>Gestionar planes de alimentacion</h1>
            <p className="section-copy">
              Arma el plan comida por comida, con alimentos, cantidades y macros. Despues asignalo a
              un alumno y lo ve en su portal.
            </p>
          </div>
          <div className="action-row">
            <Link className="button-link secondary" to="/nutrition">
              Volver a Nutricion
            </Link>
          </div>
        </div>
      </div>

      {feedback ? <p className="section-copy">{feedback}</p> : null}

      <div className="kpi-grid">
        <KpiCard icon="restaurant_menu" trend="Catalogo" label="Planes" value={plans.length} />
        <KpiCard
          icon="assignment_turned_in"
          trend="En uso"
          label="Planes asignados"
          value={plans.filter((plan) => (plan.assignments?.length ?? 0) > 0).length}
        />
        <KpiCard
          icon="restaurant"
          trend="Editor"
          label="Comidas del plan abierto"
          value={openVersion?.meals.length ?? 0}
        />
        <KpiCard
          icon="local_fire_department"
          trend={dayFilter === null ? "Todos los dias" : (DAY_NAMES[dayFilter] ?? "")}
          label="Calorias del dia"
          value={dayTotals ? `${dayTotals.calories} kcal` : "-"}
        />
      </div>

      <details className="quick-form">
        <summary>Crear plan de alimentacion</summary>
        <form className="form-grid" onSubmit={(event) => void createPlan(event)}>
          <Input label="Nombre" name="name" required />
          <Input label="Objetivo (ej: deficit calorico)" name="objective" />
          <Input label="Calorias objetivo/dia" name="targetCalories" type="number" />
          <Input label="Proteina objetivo (g)" name="targetProteinG" type="number" />
          <Input label="Carbohidratos objetivo (g)" name="targetCarbsG" type="number" />
          <Input label="Grasas objetivo (g)" name="targetFatG" type="number" />
          <div className="form-actions">
            <button type="submit">Crear plan</button>
          </div>
        </form>
      </details>

      <section className="glass-panel">
        <div className="panel-header">
          <h2>Tus planes</h2>
          <span className="chip active">{plans.length} planes</span>
        </div>
        {plans.length === 0 ? (
          <EmptyState title="Todavia no creaste ningun plan de alimentacion." />
        ) : (
          <div style={{ display: "grid", gap: "var(--space-4)" }}>
            {plans.map((plan) => {
              const isOpen = openPlanId === plan.id;
              return (
                <div className="glass-panel" key={plan.id}>
                  <div className="row-between">
                    <div>
                      <strong>{plan.name}</strong>
                      <p className="muted">
                        {plan.objective ?? "Sin objetivo definido"}
                        {plan.assignments?.length
                          ? ` · asignado a ${plan.assignments.length} alumno(s)`
                          : ""}
                      </p>
                      {plan.content ? (
                        <p className="muted">Plan legacy (texto): {plan.content}</p>
                      ) : null}
                    </div>
                    <div className="subtle-actions">
                      <button type="button" onClick={() => setAssignPlanId(plan.id)}>
                        Asignar a alumno
                      </button>
                      <button type="button" onClick={() => void openPlan(plan)}>
                        {isOpen ? "Cerrar" : "Editar"}
                      </button>
                    </div>
                  </div>

                  {isOpen && openVersion ? (
                    <div style={{ marginTop: "var(--space-4)" }}>
                      <div className="segmented">
                        {DAY_FILTERS.map((filter) => (
                          <button
                            className={dayFilter === filter.value ? "active" : ""}
                            key={filter.label}
                            onClick={() => setDayFilter(filter.value)}
                            type="button"
                          >
                            {filter.label}
                          </button>
                        ))}
                      </div>

                      {dayTotals ? (
                        <p className="section-copy">
                          Total del dia: {dayTotals.calories} kcal · {dayTotals.proteinG}g proteina
                          · {dayTotals.carbsG}g carbs · {dayTotals.fatG}g grasas
                          {openVersion.targetCalories
                            ? ` (objetivo ${openVersion.targetCalories} kcal)`
                            : ""}
                        </p>
                      ) : null}

                      {visibleMeals.length === 0 ? (
                        <p className="muted">
                          {dayFilter === null
                            ? "Sin comidas generales. Agrega la primera abajo."
                            : `Sin comidas especificas para ${DAY_NAMES[dayFilter]}. Se aplican las comidas de "Todos los dias".`}
                        </p>
                      ) : (
                        visibleMeals
                          .slice()
                          .sort((a, b) => a.order - b.order)
                          .map((meal) => (
                            <MealEditor
                              key={meal.id}
                              meal={meal}
                              onAddItem={(event) => void addItem(meal.id, event)}
                              onRemoveItem={(itemId) => void removeItem(itemId)}
                              onRemoveMeal={() => void removeMeal(meal.id)}
                            />
                          ))
                      )}

                      <details className="quick-form" open={visibleMeals.length === 0}>
                        <summary>
                          Agregar comida (
                          {dayFilter === null ? "todos los dias" : DAY_NAMES[dayFilter]})
                        </summary>
                        <form className="form-grid" onSubmit={(event) => void addMeal(event)}>
                          <Select
                            label="Nombre"
                            name="name"
                            defaultValue="Desayuno"
                            options={[
                              { label: "Desayuno", value: "Desayuno" },
                              { label: "Media manana", value: "Media manana" },
                              { label: "Almuerzo", value: "Almuerzo" },
                              { label: "Merienda", value: "Merienda" },
                              { label: "Pre-entreno", value: "Pre-entreno" },
                              { label: "Post-entreno", value: "Post-entreno" },
                              { label: "Cena", value: "Cena" },
                              { label: "Colacion", value: "Colacion" }
                            ]}
                          />
                          <Input label="Horario (ej: 08:00)" name="time" />
                          <Input label="Notas" name="notes" />
                          <div className="form-actions">
                            <button type="submit">Agregar comida</button>
                          </div>
                        </form>
                      </details>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <Modal
        title="Asignar plan a un alumno"
        open={assignPlanId !== null}
        onClose={() => setAssignPlanId(null)}
      >
        <form className="form-grid" onSubmit={(event) => void assignToStudent(event)}>
          <EntitySelect
            label="Alumno"
            options={students.map((student) => ({
              id: student.id,
              label: `${student.firstName} ${student.lastName}`
            }))}
            value={selectedStudentId}
            onChange={setSelectedStudentId}
            required
          />
          <p className="section-copy">Si el alumno ya tenia un plan activo, queda cancelado.</p>
          <div className="form-actions">
            <button type="submit" disabled={!selectedStudentId}>
              Asignar plan
            </button>
          </div>
        </form>
      </Modal>
    </section>
  );
}

function MealEditor({
  meal,
  onAddItem,
  onRemoveItem,
  onRemoveMeal
}: {
  meal: NutritionMealDetail;
  onAddItem: (event: FormEvent<HTMLFormElement>) => void;
  onRemoveItem: (itemId: string) => void;
  onRemoveMeal: () => void;
}): React.ReactElement {
  const totals = sumMacros([meal]);
  return (
    <div className="glass-panel" style={{ marginTop: "var(--space-4)" }}>
      <div className="row-between">
        <div>
          <strong>
            {meal.name} {meal.time ? `· ${meal.time}` : ""}
          </strong>
          <p className="muted">
            {totals.calories} kcal · {totals.proteinG}g P · {totals.carbsG}g C · {totals.fatG}g G
          </p>
        </div>
        <button
          className="icon-button"
          type="button"
          title="Eliminar comida"
          onClick={onRemoveMeal}
        >
          <span className="material-symbols-outlined">delete</span>
        </button>
      </div>

      {meal.items.length > 0 ? (
        <ul className="timeline compact">
          {meal.items.map((item) => (
            <li key={item.id}>
              <div className="row-between">
                <div>
                  <strong>{item.foodName}</strong>
                  <span className="muted">
                    {item.quantity != null ? ` ${item.quantity} ${item.unit ?? ""}` : ""}
                    {item.calories != null ? ` · ${item.calories} kcal` : ""}
                    {item.proteinG != null ? ` · ${item.proteinG}g P` : ""}
                    {item.carbsG != null ? ` · ${item.carbsG}g C` : ""}
                    {item.fatG != null ? ` · ${item.fatG}g G` : ""}
                  </span>
                </div>
                <button
                  className="icon-button"
                  type="button"
                  title="Quitar alimento"
                  onClick={() => onRemoveItem(item.id)}
                >
                  <span className="material-symbols-outlined">delete</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted">Sin alimentos todavia.</p>
      )}

      <details className="quick-form">
        <summary>Agregar alimento</summary>
        <form className="form-grid" onSubmit={onAddItem}>
          <Input label="Alimento" name="foodName" required />
          <Input label="Cantidad" name="quantity" type="number" step="0.1" />
          <Input label="Unidad (g, ml, unidad)" name="unit" />
          <Input label="Calorias" name="calories" type="number" />
          <Input label="Proteina (g)" name="proteinG" type="number" step="0.1" />
          <Input label="Carbohidratos (g)" name="carbsG" type="number" step="0.1" />
          <Input label="Grasas (g)" name="fatG" type="number" step="0.1" />
          <div className="form-actions">
            <button type="submit">Agregar</button>
          </div>
        </form>
      </details>
    </div>
  );
}
