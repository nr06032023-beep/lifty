import type { FormEvent } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { useStudentAuth } from "../../features/student/StudentAuthProvider";
import { Input } from "../../shared/components/Input";
import { Select } from "../../shared/components/Select";
import { getFormString } from "../../shared/forms/form-data";
import { studentApiClient } from "../../shared/http/http-client";
import type { NutritionAssignmentDetail } from "./nutrition-shared";
import { NutritionMealsView } from "./nutrition-shared";

// ─── Tipos ───────────────────────────────────────────────────────────────────

type LogEntry = {
  id: string;
  foodName: string;
  mealType: string;
  quantityGrams?: number | null;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
};

type FoodItem = {
  id: string;
  name: string;
  category?: string | null;
  servingLabel?: string | null;
  servingGrams?: number | null;
  caloriesPer100: number;
  proteinPer100: number;
  carbsPer100: number;
  fatPer100: number;
};

type Targets = {
  calories?: number | null | undefined;
  proteinG?: number | null | undefined;
  carbsG?: number | null | undefined;
  fatG?: number | null | undefined;
};

const MEAL_GROUPS: Array<{ value: string; label: string; types: string[] }> = [
  { value: "BREAKFAST", label: "Desayuno", types: ["BREAKFAST"] },
  { value: "MID_MORNING", label: "Media manana", types: ["MID_MORNING"] },
  { value: "LUNCH", label: "Almuerzo", types: ["LUNCH"] },
  { value: "SNACK", label: "Merienda", types: ["SNACK"] },
  { value: "DINNER", label: "Cena", types: ["DINNER"] },
  { value: "OTHER", label: "Otras", types: ["OTHER", "PRE_WORKOUT", "POST_WORKOUT"] }
];

const MEAL_OPTIONS = [
  { label: "Desayuno", value: "BREAKFAST" },
  { label: "Media manana", value: "MID_MORNING" },
  { label: "Almuerzo", value: "LUNCH" },
  { label: "Merienda", value: "SNACK" },
  { label: "Pre-entreno", value: "PRE_WORKOUT" },
  { label: "Post-entreno", value: "POST_WORKOUT" },
  { label: "Cena", value: "DINNER" },
  { label: "Otra", value: "OTHER" }
];

function formatDayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function shiftDay(key: string, delta: number): string {
  const date = new Date(`${key}T12:00:00`);
  date.setDate(date.getDate() + delta);
  return formatDayKey(date);
}

function dayLabel(key: string): string {
  const today = formatDayKey(new Date());
  if (key === today) return "Hoy";
  if (key === shiftDay(today, -1)) return "Ayer";
  return new Date(`${key}T12:00:00`).toLocaleDateString("es-AR", {
    weekday: "long",
    day: "2-digit",
    month: "short"
  });
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}

// ─── Página ──────────────────────────────────────────────────────────────────

/**
 * Diario de comidas del alumno (estilo Fitia): registra lo que come, la app
 * calcula los macros del día y los compara con el objetivo que fijó el
 * entrenador en su plan.
 */
export function StudentNutritionPage(): React.ReactElement {
  const auth = useStudentAuth();
  const [date, setDate] = useState(() => formatDayKey(new Date()));
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [assignment, setAssignment] = useState<NutritionAssignmentDetail | null>(null);
  const [addFor, setAddFor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const reloadEntries = useCallback(() => {
    if (!auth.student) return;
    void studentApiClient
      .get<LogEntry[]>(
        `/training/nutrition-logs?organizationId=${auth.student.organizationId}&date=${date}`
      )
      .then(setEntries)
      .finally(() => setLoading(false));
  }, [auth.student, date]);

  useEffect(() => {
    reloadEntries();
  }, [reloadEntries]);

  useEffect(() => {
    if (!auth.student) return;
    void studentApiClient
      .get<NutritionAssignmentDetail[]>(
        `/training/nutrition-assignments?organizationId=${auth.student.organizationId}&status=ACTIVE`
      )
      .then((result) => setAssignment(result.at(0) ?? null));
  }, [auth.student]);

  const totals = useMemo(
    () => ({
      calories: round(entries.reduce((sum, item) => sum + item.calories, 0)),
      proteinG: round(entries.reduce((sum, item) => sum + item.proteinG, 0)),
      carbsG: round(entries.reduce((sum, item) => sum + item.carbsG, 0)),
      fatG: round(entries.reduce((sum, item) => sum + item.fatG, 0))
    }),
    [entries]
  );

  const targets: Targets | null = assignment?.planVersion
    ? {
        calories: assignment.planVersion.targetCalories,
        proteinG: assignment.planVersion.targetProteinG,
        carbsG: assignment.planVersion.targetCarbsG,
        fatG: assignment.planVersion.targetFatG
      }
    : null;

  async function removeEntry(id: string): Promise<void> {
    await studentApiClient.delete(`/training/nutrition-logs/${id}`);
    reloadEntries();
  }

  return (
    <section className="student-portal-page">
      <div className="surface-hero">
        <p className="section-kicker">Alimentacion</p>
        <h1>Mi diario de comidas</h1>
        <p className="section-copy">
          Registra lo que comes y mira tus calorias y macros del dia. Tu entrenador ve este registro
          para ajustar tu plan.
        </p>
      </div>

      <div className="data-toolbar">
        <div className="segmented">
          <button type="button" onClick={() => setDate((value) => shiftDay(value, -1))}>
            ← Anterior
          </button>
          <button className="active" type="button">
            {dayLabel(date)}
          </button>
          <button
            type="button"
            disabled={date >= formatDayKey(new Date())}
            onClick={() => setDate((value) => shiftDay(value, 1))}
          >
            Siguiente →
          </button>
        </div>
      </div>

      <section className="glass-panel">
        <div className="panel-header">
          <h2>Resumen del dia</h2>
          {targets?.calories ? (
            <span className="chip active">
              {Math.round((totals.calories / targets.calories) * 100)}% del objetivo
            </span>
          ) : null}
        </div>
        <MacroBar
          label="Calorias"
          value={totals.calories}
          target={targets?.calories}
          unit=" kcal"
        />
        <MacroBar label="Proteina" value={totals.proteinG} target={targets?.proteinG} unit=" g" />
        <MacroBar label="Carbohidratos" value={totals.carbsG} target={targets?.carbsG} unit=" g" />
        <MacroBar label="Grasas" value={totals.fatG} target={targets?.fatG} unit=" g" />
        {!targets ? (
          <p className="muted">
            Todavia no tenes objetivos: cuando tu entrenador te asigne un plan con metas de calorias
            y macros, aca vas a ver el progreso contra ellas.
          </p>
        ) : null}
      </section>

      {loading ? (
        <p className="muted">Cargando tu diario...</p>
      ) : (
        MEAL_GROUPS.map((group) => {
          const groupEntries = entries.filter((entry) => group.types.includes(entry.mealType));
          const groupCalories = round(groupEntries.reduce((sum, item) => sum + item.calories, 0));
          return (
            <section className="glass-panel" key={group.value}>
              <div className="panel-header">
                <h2>{group.label}</h2>
                <span className="muted">{groupCalories} kcal</span>
              </div>
              {groupEntries.length > 0 ? (
                <ul className="timeline compact">
                  {groupEntries.map((entry) => (
                    <li key={entry.id}>
                      <div className="row-between">
                        <div>
                          <strong>{entry.foodName}</strong>
                          <span className="muted">
                            {entry.quantityGrams ? `${entry.quantityGrams} g · ` : ""}
                            {entry.calories} kcal · {entry.proteinG}g P · {entry.carbsG}g C ·{" "}
                            {entry.fatG}g G
                          </span>
                        </div>
                        <button
                          className="icon-button"
                          type="button"
                          title="Quitar"
                          onClick={() => void removeEntry(entry.id)}
                        >
                          <span className="material-symbols-outlined">delete</span>
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted">Sin comidas registradas.</p>
              )}
              {addFor === group.value && auth.student ? (
                <AddFoodForm
                  organizationId={auth.student.organizationId}
                  studentId={auth.student.id}
                  date={date}
                  defaultMealType={group.value}
                  onDone={() => {
                    setAddFor(null);
                    reloadEntries();
                  }}
                  onCancel={() => setAddFor(null)}
                />
              ) : (
                <div className="form-actions">
                  <button type="button" onClick={() => setAddFor(group.value)}>
                    + Agregar alimento
                  </button>
                </div>
              )}
            </section>
          );
        })
      )}

      {assignment?.planVersion ? (
        <details className="quick-form">
          <summary>Plan sugerido por tu entrenador</summary>
          <NutritionMealsView version={assignment.planVersion} />
        </details>
      ) : null}
    </section>
  );
}

// ─── Barra de macro vs objetivo ──────────────────────────────────────────────

function MacroBar({
  label,
  value,
  target,
  unit
}: {
  label: string;
  value: number;
  target?: number | null | undefined;
  unit: string;
}): React.ReactElement {
  const pct = target ? Math.min(100, Math.round((value / target) * 100)) : null;
  const over = target != null && value > target;
  return (
    <div style={{ marginBottom: "12px" }}>
      <div className="row-between">
        <span className="muted">{label}</span>
        <strong>
          {value}
          {unit}
          {target ? ` / ${target}${unit}` : ""}
        </strong>
      </div>
      {pct != null ? (
        <div
          style={{
            height: "6px",
            borderRadius: "4px",
            background: "rgba(255,255,255,0.08)",
            marginTop: "4px"
          }}
        >
          <div
            style={{
              width: `${pct}%`,
              height: "100%",
              borderRadius: "4px",
              background: over ? "var(--color-danger)" : "var(--color-brand)"
            }}
          />
        </div>
      ) : null}
    </div>
  );
}

// ─── Alta de alimento (catálogo con búsqueda o entrada manual) ───────────────

function AddFoodForm({
  organizationId,
  studentId,
  date,
  defaultMealType,
  onDone,
  onCancel
}: {
  organizationId: string;
  studentId: string;
  date: string;
  defaultMealType: string;
  onDone: () => void;
  onCancel: () => void;
}): React.ReactElement {
  const [mode, setMode] = useState<"catalog" | "manual">("catalog");
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<FoodItem[]>([]);
  const [selected, setSelected] = useState<FoodItem | null>(null);
  const [grams, setGrams] = useState("100");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      void studentApiClient
        .get<FoodItem[]>(
          `/training/foods?organizationId=${organizationId}&search=${encodeURIComponent(search)}&limit=20`
        )
        .then(setResults);
    }, 250);
    return () => clearTimeout(timer);
  }, [organizationId, search]);

  const gramsNumber = Number(grams) || 0;
  const preview = selected
    ? {
        calories: Math.round((selected.caloriesPer100 * gramsNumber) / 100),
        proteinG: Math.round((selected.proteinPer100 * gramsNumber) / 10) / 10,
        carbsG: Math.round((selected.carbsPer100 * gramsNumber) / 10) / 10,
        fatG: Math.round((selected.fatPer100 * gramsNumber) / 10) / 10
      }
    : null;

  function pickFood(food: FoodItem): void {
    setSelected(food);
    setGrams(String(food.servingGrams ?? 100));
  }

  async function submit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const mealType = getFormString(form, "mealType") || defaultMealType;
    setSaving(true);
    try {
      if (mode === "catalog") {
        if (!selected || gramsNumber <= 0) return;
        await studentApiClient.post("/training/nutrition-logs", {
          organizationId,
          studentId,
          date,
          mealType,
          foodItemId: selected.id,
          quantityGrams: gramsNumber
        });
      } else {
        const numeric = (name: string): number => Number(getFormString(form, name)) || 0;
        await studentApiClient.post("/training/nutrition-logs", {
          organizationId,
          studentId,
          date,
          mealType,
          foodName: getFormString(form, "foodName"),
          calories: numeric("calories"),
          proteinG: numeric("proteinG"),
          carbsG: numeric("carbsG"),
          fatG: numeric("fatG")
        });
      }
      onDone();
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="form-grid" onSubmit={(event) => void submit(event)}>
      <div className="segmented wide">
        <button
          className={mode === "catalog" ? "active" : ""}
          type="button"
          onClick={() => setMode("catalog")}
        >
          Buscar alimento
        </button>
        <button
          className={mode === "manual" ? "active" : ""}
          type="button"
          onClick={() => setMode("manual")}
        >
          Cargar a mano
        </button>
      </div>

      <Select
        label="Comida"
        name="mealType"
        defaultValue={defaultMealType}
        options={MEAL_OPTIONS}
      />

      {mode === "catalog" ? (
        <>
          <Input
            label="Buscar (ej: pollo, arroz, banana)"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setSelected(null);
            }}
          />
          {!selected ? (
            <ul className="timeline compact wide">
              {results.map((food) => (
                <li key={food.id}>
                  <button
                    type="button"
                    style={{ width: "100%", textAlign: "left" }}
                    onClick={() => pickFood(food)}
                  >
                    <strong>{food.name}</strong>{" "}
                    <span className="muted">
                      {food.caloriesPer100} kcal/100g
                      {food.servingLabel ? ` · ${food.servingLabel}` : ""}
                    </span>
                  </button>
                </li>
              ))}
              {results.length === 0 ? (
                <li>
                  <span className="muted">
                    Sin resultados. Proba con otro nombre o cargalo a mano.
                  </span>
                </li>
              ) : null}
            </ul>
          ) : (
            <>
              <p className="section-copy wide">
                <strong>{selected.name}</strong>
                {selected.servingLabel && selected.servingGrams
                  ? ` (${selected.servingLabel} ≈ ${selected.servingGrams} g)`
                  : ""}
              </p>
              <Input
                label="Cantidad (gramos)"
                type="number"
                min={1}
                value={grams}
                onChange={(event) => setGrams(event.target.value)}
                required
              />
              {preview ? (
                <p className="muted wide">
                  {preview.calories} kcal · {preview.proteinG}g P · {preview.carbsG}g C ·{" "}
                  {preview.fatG}g G
                </p>
              ) : null}
            </>
          )}
        </>
      ) : (
        <>
          <Input label="Alimento" name="foodName" required />
          <Input label="Calorias (kcal)" name="calories" type="number" min={0} required />
          <Input label="Proteina (g)" name="proteinG" type="number" step="0.1" min={0} />
          <Input label="Carbohidratos (g)" name="carbsG" type="number" step="0.1" min={0} />
          <Input label="Grasas (g)" name="fatG" type="number" step="0.1" min={0} />
        </>
      )}

      <div className="form-actions">
        <button type="submit" disabled={saving || (mode === "catalog" && !selected)}>
          {saving ? "Guardando..." : "Registrar"}
        </button>
        <button type="button" onClick={onCancel}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
