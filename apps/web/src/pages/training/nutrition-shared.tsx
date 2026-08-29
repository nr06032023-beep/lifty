import { Table } from "../../shared/components/Table";

// ─── Tipos compartidos de nutrición (perfil, builder y portal del alumno) ────

export type NutritionMealItemDetail = {
  id: string;
  foodName: string;
  quantity?: number | null;
  unit?: string | null;
  calories?: number | null;
  proteinG?: number | null;
  carbsG?: number | null;
  fatG?: number | null;
  notes?: string | null;
};

export type NutritionMealDetail = {
  id: string;
  dayOfWeek?: number | null;
  order: number;
  name: string;
  time?: string | null;
  notes?: string | null;
  items: NutritionMealItemDetail[];
};

export type NutritionVersionDetail = {
  id: string;
  version?: number;
  notes?: string | null;
  targetCalories?: number | null;
  targetProteinG?: number | null;
  targetCarbsG?: number | null;
  targetFatG?: number | null;
  meals: NutritionMealDetail[];
};

export type NutritionPlanDetail = {
  id: string;
  name: string;
  objective?: string | null;
  status: string;
  content?: string | null;
  versions: NutritionVersionDetail[];
};

export type NutritionAssignmentDetail = {
  id: string;
  startsAt: string;
  nutritionPlan: { id: string; name: string; objective?: string | null };
  planVersion?: NutritionVersionDetail | null;
};

export const DAY_NAMES = [
  "",
  "Lunes",
  "Martes",
  "Miercoles",
  "Jueves",
  "Viernes",
  "Sabado",
  "Domingo"
];

export type MacroTotals = { calories: number; proteinG: number; carbsG: number; fatG: number };

export function sumMacros(meals: NutritionMealDetail[]): MacroTotals {
  const totals: MacroTotals = { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 };
  for (const meal of meals) {
    for (const item of meal.items) {
      totals.calories += item.calories ?? 0;
      totals.proteinG += item.proteinG ?? 0;
      totals.carbsG += item.carbsG ?? 0;
      totals.fatG += item.fatG ?? 0;
    }
  }
  return totals;
}

// ─── Vista de solo lectura de las comidas de una versión ─────────────────────

export function NutritionMealsView({
  version
}: {
  version: NutritionVersionDetail;
}): React.ReactElement {
  const generalMeals = version.meals.filter((meal) => meal.dayOfWeek == null);
  const byDay = new Map<number, NutritionMealDetail[]>();
  for (const meal of version.meals) {
    if (meal.dayOfWeek == null) continue;
    byDay.set(meal.dayOfWeek, [...(byDay.get(meal.dayOfWeek) ?? []), meal]);
  }

  return (
    <div>
      {version.targetCalories || version.targetProteinG ? (
        <p className="section-copy">
          Objetivos diarios: {version.targetCalories ? `${version.targetCalories} kcal` : ""}
          {version.targetProteinG ? ` · ${version.targetProteinG}g proteina` : ""}
          {version.targetCarbsG ? ` · ${version.targetCarbsG}g carbohidratos` : ""}
          {version.targetFatG ? ` · ${version.targetFatG}g grasas` : ""}
        </p>
      ) : null}
      {generalMeals.length > 0 ? <MealGroup title="Todos los dias" meals={generalMeals} /> : null}
      {[...byDay.entries()]
        .sort(([a], [b]) => a - b)
        .map(([day, meals]) => (
          <MealGroup key={day} title={DAY_NAMES[day] ?? `Dia ${day}`} meals={meals} />
        ))}
      {version.meals.length === 0 ? (
        <p className="section-copy">El plan todavia no tiene comidas cargadas.</p>
      ) : null}
    </div>
  );
}

function MealGroup({
  title,
  meals
}: {
  title: string;
  meals: NutritionMealDetail[];
}): React.ReactElement {
  return (
    <details className="quick-form" open>
      <summary>{title}</summary>
      {meals
        .slice()
        .sort((a, b) => a.order - b.order)
        .map((meal) => (
          <div key={meal.id}>
            <h3>
              {meal.name} {meal.time ? `· ${meal.time}` : ""}
            </h3>
            {meal.items.length > 0 ? (
              <Table columns={["Alimento", "Cantidad", "Calorias", "Proteina", "Carbs", "Grasas"]}>
                {meal.items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.foodName}</td>
                    <td>
                      {item.quantity != null ? `${item.quantity} ${item.unit ?? ""}`.trim() : "-"}
                    </td>
                    <td>{item.calories != null ? `${item.calories} kcal` : "-"}</td>
                    <td>{item.proteinG != null ? `${item.proteinG} g` : "-"}</td>
                    <td>{item.carbsG != null ? `${item.carbsG} g` : "-"}</td>
                    <td>{item.fatG != null ? `${item.fatG} g` : "-"}</td>
                  </tr>
                ))}
              </Table>
            ) : (
              <p className="section-copy">Sin alimentos cargados.</p>
            )}
          </div>
        ))}
    </details>
  );
}
