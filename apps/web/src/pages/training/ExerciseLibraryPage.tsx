import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { Badge } from "../../shared/components/Badge";
import { Input } from "../../shared/components/Input";
import { Select } from "../../shared/components/Select";
import { Table } from "../../shared/components/Table";
import { useAuth } from "../../features/auth/AuthProvider";
import { getFormString } from "../../shared/forms/form-data";
import { apiClient } from "../../shared/http/http-client";
import { useCurrentOrganization } from "../operations/use-current-organization";
import type { Exercise, PagedResult } from "./training-types";
import { unwrapPaged } from "./training-types";

export function ExerciseLibraryPage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const { user } = useAuth();
  const isSuperAdmin = user?.systemRole === "SUPER_ADMIN";
  const [items, setItems] = useState<Exercise[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [videoDraft, setVideoDraft] = useState("");
  const [imageDraft, setImageDraft] = useState("");
  const [savingMedia, setSavingMedia] = useState(false);

  useEffect(() => {
    void apiClient
      .get<PagedResult<Exercise> | Exercise[]>(
        `/training/exercises${organization ? `?organizationId=${organization.id}&limit=200` : "?limit=200"}`
      )
      .then((result) => setItems(unwrapPaged(result)));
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
      secondaryMuscles: getFormString(form, "secondaryMuscles"),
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

  function startEditingMedia(item: Exercise): void {
    setEditingId(item.id);
    setVideoDraft(item.videoUrl ?? "");
    setImageDraft(item.imageUrl ?? "");
  }

  function cancelEditingMedia(): void {
    setEditingId(null);
    setVideoDraft("");
    setImageDraft("");
  }

  async function saveMedia(id: string): Promise<void> {
    setSavingMedia(true);
    try {
      const updated = await apiClient.patch<Exercise>(`/training/exercises/${id}`, {
        videoUrl: videoDraft || null,
        imageUrl: imageDraft || null
      });
      setItems((current) => current.map((item) => (item.id === id ? updated : item)));
      cancelEditingMedia();
    } finally {
      setSavingMedia(false);
    }
  }

  async function archiveExercise(item: Exercise): Promise<void> {
    if (!window.confirm(`Archivar "${item.name}"? Deja de estar disponible para nuevas rutinas.`)) {
      return;
    }
    await apiClient.patch(`/training/exercises/${item.id}/archive`, {});
    setItems((current) => current.filter((exercise) => exercise.id !== item.id));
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
        <Table columns={["Ejercicio", "Musculos", "Categoria", "Nivel", "Tipo", "Tecnica"]}>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                <strong>{item.name}</strong>
                {item.equipment ? <p className="muted">{item.equipment}</p> : null}
              </td>
              <td>
                <span>{item.muscleGroup}</span>
                {item.secondaryMuscles ? <p className="muted">+ {item.secondaryMuscles}</p> : null}
              </td>
              <td>{item.category}</td>
              <td>{item.difficulty}</td>
              <td>
                <Badge>{item.scope}</Badge>
              </td>
              <td>
                {isSuperAdmin && editingId === item.id ? (
                  <div className="form-grid" style={{ minWidth: "220px" }}>
                    <Input
                      label="Link del video"
                      value={videoDraft}
                      onChange={(event) => setVideoDraft(event.target.value)}
                      placeholder="https://..."
                    />
                    <Input
                      label="Link de imagen"
                      value={imageDraft}
                      onChange={(event) => setImageDraft(event.target.value)}
                      placeholder="https://..."
                    />
                    <div className="form-actions">
                      <button
                        type="button"
                        disabled={savingMedia}
                        onClick={() => void saveMedia(item.id)}
                      >
                        {savingMedia ? "Guardando..." : "Guardar"}
                      </button>
                      <button type="button" onClick={cancelEditingMedia} disabled={savingMedia}>
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="row-between">
                    {item.videoUrl ? (
                      <a
                        href={item.videoUrl}
                        target="_blank"
                        rel="noreferrer"
                        title="Ver video de tecnica"
                      >
                        <span className="material-symbols-outlined">play_circle</span>
                      </a>
                    ) : (
                      <span className="muted">Sin video</span>
                    )}
                    {isSuperAdmin ? (
                      <button
                        className="icon-button"
                        type="button"
                        title="Agregar o editar link de video/imagen"
                        onClick={() => startEditingMedia(item)}
                      >
                        <span className="material-symbols-outlined">edit</span>
                      </button>
                    ) : null}
                    {item.scope === "ORGANIZATION" ? (
                      <button
                        className="icon-button"
                        type="button"
                        title="Archivar ejercicio"
                        onClick={() => void archiveExercise(item)}
                      >
                        <span className="material-symbols-outlined">archive</span>
                      </button>
                    ) : null}
                  </div>
                )}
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
          <Input
            label="Musculos secundarios"
            name="secondaryMuscles"
            placeholder="Triceps, Hombro"
          />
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
