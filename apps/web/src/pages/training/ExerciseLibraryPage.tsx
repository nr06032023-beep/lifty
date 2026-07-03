import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { Badge } from "../../shared/components/Badge";
import { Input } from "../../shared/components/Input";
import { Select } from "../../shared/components/Select";
import { Table } from "../../shared/components/Table";
import { getFormString } from "../../shared/forms/form-data";
import { apiClient } from "../../shared/http/http-client";
import { useCurrentOrganization } from "../operations/use-current-organization";
import type { Exercise } from "./training-types";

type PagedExercises = { data: Exercise[]; total: number; page: number; limit: number };

export function ExerciseLibraryPage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const [items, setItems] = useState<Exercise[]>([]);
  useEffect(() => {
    void apiClient
      .get<PagedExercises>(
        `/training/exercises${organization ? `?organizationId=${organization.id}` : ""}`
      )
      .then((result) => setItems(result.data));
  }, [organization]);
  async function create(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const scope = getFormString(form, "scope");
    const item = await apiClient.post<Exercise>("/training/exercises", {
      organizationId: organization?.id,
      scope,
      name: getFormString(form, "name"),
      muscleGroup: getFormString(form, "muscleGroup"),
      category: getFormString(form, "category"),
      equipment: getFormString(form, "equipment"),
      difficulty: getFormString(form, "difficulty"),
      imageUrl: getFormString(form, "imageUrl"),
      videoUrl: getFormString(form, "videoUrl"),
      description: getFormString(form, "description"),
      tips: getFormString(form, "tips"),
      commonMistakes: getFormString(form, "commonMistakes")
    });
    setItems((current) => [item, ...current]);
    event.currentTarget.reset();
  }
  return (
    <section className="page-surface">
      <div className="surface-hero">
        <p className="section-kicker">Exercise library</p>
        <div className="page-header">
          <div>
            <h1>Biblioteca de ejercicios</h1>
            <p className="section-copy">Catalogo tecnico para construir rutinas sin friccion.</p>
          </div>
        </div>
      </div>
      <div className="kpi-grid">
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">fitness_center</span>
            <span className="kpi-trend">Library</span>
          </div>
          <div>
            <p className="kpi-label">Ejercicios</p>
            <p className="kpi-value">{items.length}</p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">category</span>
            <span className="kpi-trend">Grupos</span>
          </div>
          <div>
            <p className="kpi-label">Musculos</p>
            <p className="kpi-value">{new Set(items.map((item) => item.muscleGroup)).size}</p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">trending_up</span>
            <span className="kpi-trend">Nivel</span>
          </div>
          <div>
            <p className="kpi-label">Avanzados</p>
            <p className="kpi-value">
              {items.filter((item) => item.difficulty === "ADVANCED").length}
            </p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">public</span>
            <span className="kpi-trend">Scope</span>
          </div>
          <div>
            <p className="kpi-label">Globales</p>
            <p className="kpi-value">{items.filter((item) => item.scope === "GLOBAL").length}</p>
          </div>
        </article>
      </div>
      <section className="table-panel">
        <div className="data-toolbar">
          <span className="chip active">{items.length} registros</span>
          <span className="muted">Catalogo cargado desde training.</span>
        </div>
        <Table columns={["Ejercicio", "Grupo", "Categoria", "Nivel", "Tipo"]}>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                <strong>{item.name}</strong>
              </td>
              <td>{item.muscleGroup}</td>
              <td>{item.category}</td>
              <td>{item.difficulty}</td>
              <td>
                <Badge>{item.scope}</Badge>
              </td>
            </tr>
          ))}
        </Table>
      </section>
      <details className="quick-form">
        <summary>Crear ejercicio</summary>
        <form className="form-grid" onSubmit={(event) => void create(event)}>
          <Select
            label="Tipo"
            name="scope"
            options={[
              { label: "Global", value: "GLOBAL" },
              { label: "Propio", value: "ORGANIZATION" }
            ]}
          />
          <Input label="Nombre" name="name" required />
          <Input label="Grupo muscular" name="muscleGroup" required />
          <Input label="Categoria" name="category" required />
          <Input label="Equipamiento" name="equipment" />
          <Select
            label="Dificultad"
            name="difficulty"
            options={[
              { label: "Inicial", value: "BEGINNER" },
              { label: "Intermedio", value: "INTERMEDIATE" },
              { label: "Avanzado", value: "ADVANCED" }
            ]}
          />
          <Input label="Imagen" name="imageUrl" />
          <Input label="Video" name="videoUrl" />
          <Input label="Descripcion tecnica" name="description" />
          <Input label="Consejos" name="tips" />
          <Input label="Errores frecuentes" name="commonMistakes" />
          <div className="form-actions">
            <button type="submit">Crear ejercicio</button>
          </div>
        </form>
      </details>
    </section>
  );
}
