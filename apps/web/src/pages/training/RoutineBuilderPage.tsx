import type { FormEvent } from "react";
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { EmptyState } from "../../shared/components/EmptyState";
import { EntitySelect } from "../../shared/components/EntitySelect";
import { Input } from "../../shared/components/Input";
import { Modal } from "../../shared/components/Modal";
import { Select } from "../../shared/components/Select";
import { getFormString } from "../../shared/forms/form-data";
import { apiClient } from "../../shared/http/http-client";
import type { Student } from "../operations/operations-types";
import { useCurrentOrganization } from "../operations/use-current-organization";
import type {
  Exercise,
  PagedResult,
  Routine,
  RoutineExerciseItem,
  RoutineTemplate,
  RoutineVersionDetail
} from "./training-types";
import { unwrapPaged } from "./training-types";

// La respuesta de "clonar plantilla" ya trae la version con sus ejercicios
// completos (ver training.service.ts#cloneRoutineFromTemplate), asi que la
// tipamos aparte para poder abrir el editor sin pedir nada mas al backend.
type ClonedRoutine = Omit<Routine, "versions"> & {
  versions: Array<{ id: string; version: number; exercises: RoutineExerciseItem[] }>;
};

type ExerciseDraft = {
  sets: string;
  reps: string;
  suggestedWeight: string;
  restSeconds: string;
  tempo: string;
  blockType: string;
  supersetGroup: string;
  progressionType: string;
  notes: string;
};

const emptyDraft: ExerciseDraft = {
  sets: "",
  reps: "",
  suggestedWeight: "",
  restSeconds: "",
  tempo: "",
  blockType: "",
  supersetGroup: "",
  progressionType: "NONE",
  notes: ""
};

function draftFromItem(item: RoutineExerciseItem): ExerciseDraft {
  return {
    sets: item.sets?.toString() ?? "",
    reps: item.reps ?? "",
    suggestedWeight: item.suggestedWeight ?? "",
    restSeconds: item.restSeconds?.toString() ?? "",
    tempo: item.tempo ?? "",
    blockType: item.blockType ?? "",
    supersetGroup: item.supersetGroup ?? "",
    progressionType: item.progressionType ?? "NONE",
    notes: item.notes ?? ""
  };
}

function latestVersionId(routine: Routine): string | undefined {
  return routine.versions.reduce<{ id: string; version: number } | undefined>(
    (latest, current) => (!latest || current.version > latest.version ? current : latest),
    undefined
  )?.id;
}

export function RoutineBuilderPage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [templates, setTemplates] = useState<RoutineTemplate[]>([]);
  const [cloningTemplateId, setCloningTemplateId] = useState<string | null>(null);

  const [openRoutineId, setOpenRoutineId] = useState<string | null>(null);
  const [openVersion, setOpenVersion] = useState<RoutineVersionDetail | null>(null);
  const [openLoading, setOpenLoading] = useState(false);

  const [exerciseFilter, setExerciseFilter] = useState("");
  const [selectedExerciseId, setSelectedExerciseId] = useState("");

  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [draft, setDraft] = useState<ExerciseDraft>(emptyDraft);

  const [assignRoutineId, setAssignRoutineId] = useState<string | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [assignFeedback, setAssignFeedback] = useState("");

  const [searchParams] = useSearchParams();
  const pendingOpenId = searchParams.get("open");
  const [autoOpened, setAutoOpened] = useState(false);

  useEffect(() => {
    if (!organization) return;

    void apiClient
      .get<PagedResult<Routine> | Routine[]>(
        `/training/routines?organizationId=${organization.id}&limit=100`
      )
      .then((response) => setRoutines(unwrapPaged(response)));

    void apiClient
      .get<PagedResult<Exercise> | Exercise[]>(
        `/training/exercises?organizationId=${organization.id}&limit=200`
      )
      .then((response) => setExercises(unwrapPaged(response)));

    void apiClient
      .get<RoutineTemplate[] | PagedResult<RoutineTemplate>>("/training/routine-templates")
      .then((response) => setTemplates(unwrapPaged(response)));
  }, [organization]);

  const versionCount = useMemo(
    () => routines.reduce((total, routine) => total + routine.versions.length, 0),
    [routines]
  );

  // Cargar alumnos recien al abrir el modal de asignacion.
  useEffect(() => {
    if (!assignRoutineId || !organization) return;
    void apiClient
      .get<{ data: Student[] }>(
        `/operations/students?organizationId=${organization.id}&status=ACTIVE&limit=200`
      )
      .then((result) => setStudents(result.data));
  }, [assignRoutineId, organization]);

  const filteredExercises = useMemo(() => {
    const term = exerciseFilter.trim().toLowerCase();
    if (!term) return exercises;
    return exercises.filter(
      (exercise) =>
        exercise.name.toLowerCase().includes(term) ||
        exercise.muscleGroup.toLowerCase().includes(term) ||
        exercise.category.toLowerCase().includes(term)
    );
  }, [exercises, exerciseFilter]);

  useEffect(() => {
    if (!filteredExercises.some((exercise) => exercise.id === selectedExerciseId)) {
      setSelectedExerciseId(filteredExercises.at(0)?.id ?? "");
    }
  }, [filteredExercises, selectedExerciseId]);

  async function refreshOpenVersion(versionId: string): Promise<void> {
    const version = await apiClient.get<RoutineVersionDetail>(
      `/training/routine-versions/${versionId}`
    );
    setOpenVersion(version);
  }

  async function assignToStudent(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!organization || !assignRoutineId || !selectedStudentId) return;
    await apiClient.post("/training/assignments", {
      organizationId: organization.id,
      routineId: assignRoutineId,
      studentId: selectedStudentId,
      startsAt: new Date().toISOString()
    });
    const student = students.find((item) => item.id === selectedStudentId);
    setAssignFeedback(
      student ? `Rutina asignada a ${student.firstName} ${student.lastName}.` : "Rutina asignada."
    );
    setAssignRoutineId(null);
    setSelectedStudentId("");
  }

  async function openRoutine(routine: Routine): Promise<void> {
    if (openRoutineId === routine.id) {
      setOpenRoutineId(null);
      setOpenVersion(null);
      setEditingItemId(null);
      return;
    }

    const versionId = latestVersionId(routine);
    setOpenRoutineId(routine.id);
    setOpenVersion(null);
    setEditingItemId(null);
    setExerciseFilter("");
    if (!versionId) return;

    setOpenLoading(true);
    try {
      await refreshOpenVersion(versionId);
    } finally {
      setOpenLoading(false);
    }
  }

  async function createBlankRoutine(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!organization) return;

    const form = new FormData(event.currentTarget);
    const routine = await apiClient.post<Routine>("/training/routines", {
      organizationId: organization.id,
      name: getFormString(form, "name"),
      description: getFormString(form, "description")
    });

    setRoutines((items) => [routine, ...items]);
    event.currentTarget.reset();

    const versionId = latestVersionId(routine);
    setOpenRoutineId(routine.id);
    setOpenVersion(
      versionId ? { id: versionId, routineId: routine.id, version: 1, exercises: [] } : null
    );
  }

  async function useTemplate(templateId: string): Promise<void> {
    if (!organization) return;

    setCloningTemplateId(templateId);
    try {
      const routine = await apiClient.post<ClonedRoutine>("/training/routines/from-template", {
        templateId,
        organizationId: organization.id
      });
      setRoutines((items) => [routine, ...items]);

      const version = routine.versions.at(0);
      setOpenRoutineId(routine.id);
      setOpenVersion(version ? { ...version, routineId: routine.id } : null);
      setExerciseFilter("");
      setEditingItemId(null);
    } finally {
      setCloningTemplateId(null);
    }
  }

  async function addExercise(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!openVersion || !selectedExerciseId) return;

    const form = new FormData(event.currentTarget);
    await apiClient.post(`/training/routine-versions/${openVersion.id}/exercises`, {
      exerciseId: selectedExerciseId,
      sets: getFormString(form, "sets") ? Number(getFormString(form, "sets")) : undefined,
      reps: getFormString(form, "reps"),
      suggestedWeight: getFormString(form, "suggestedWeight"),
      restSeconds: getFormString(form, "restSeconds")
        ? Number(getFormString(form, "restSeconds"))
        : undefined,
      tempo: getFormString(form, "tempo"),
      blockType: getFormString(form, "blockType"),
      supersetGroup: getFormString(form, "supersetGroup"),
      progressionType: getFormString(form, "progressionType") || "NONE",
      notes: getFormString(form, "notes")
    });

    event.currentTarget.reset();
    await refreshOpenVersion(openVersion.id);
  }

  function startEdit(item: RoutineExerciseItem): void {
    setEditingItemId(item.id);
    setDraft(draftFromItem(item));
  }

  function cancelEdit(): void {
    setEditingItemId(null);
    setDraft(emptyDraft);
  }

  async function saveEdit(itemId: string): Promise<void> {
    if (!openVersion) return;

    await apiClient.patch(`/training/routine-exercises/${itemId}`, {
      sets: draft.sets ? Number(draft.sets) : null,
      reps: draft.reps || null,
      suggestedWeight: draft.suggestedWeight || null,
      restSeconds: draft.restSeconds ? Number(draft.restSeconds) : null,
      tempo: draft.tempo || null,
      blockType: draft.blockType || null,
      supersetGroup: draft.supersetGroup || null,
      progressionType: draft.progressionType,
      notes: draft.notes || null
    });

    cancelEdit();
    await refreshOpenVersion(openVersion.id);
  }

  async function removeItem(itemId: string): Promise<void> {
    if (!openVersion) return;

    await apiClient.delete(`/training/routine-exercises/${itemId}`);
    await refreshOpenVersion(openVersion.id);
  }

  async function moveItem(item: RoutineExerciseItem, direction: "up" | "down"): Promise<void> {
    if (!openVersion) return;

    const sorted = [...openVersion.exercises].sort((a, b) => a.order - b.order);
    const index = sorted.findIndex((exercise) => exercise.id === item.id);
    const swapIndex = direction === "up" ? index - 1 : index + 1;
    const swapWith = sorted.at(swapIndex);
    if (!swapWith) return;

    await Promise.all([
      apiClient.patch(`/training/routine-exercises/${item.id}`, { order: swapWith.order }),
      apiClient.patch(`/training/routine-exercises/${swapWith.id}`, { order: item.order })
    ]);
    await refreshOpenVersion(openVersion.id);
  }

  const sortedOpenExercises = useMemo(
    () => [...(openVersion?.exercises ?? [])].sort((a, b) => a.order - b.order),
    [openVersion]
  );

  // Abrir directo una rutina cuando llegan por link (?open=<routineId>),
  // por ejemplo desde "Personalizar y editar" en el perfil del alumno.
  useEffect(() => {
    if (autoOpened || !pendingOpenId || routines.length === 0) return;
    const routine = routines.find((item) => item.id === pendingOpenId);
    if (!routine) return;
    setAutoOpened(true);
    void openRoutine(routine);
  }, [autoOpened, pendingOpenId, routines]);

  return (
    <section className="page-surface">
      <div className="surface-hero">
        <p className="section-kicker">Entrenamiento</p>
        <div className="page-header">
          <div>
            <h1>Gestionar rutinas</h1>
            <p className="section-copy">
              Armá una rutina desde cero o partí de una plantilla, elegí los ejercicios del catálogo
              y ajustá series, repeticiones y descanso sin escribir nada a mano.
            </p>
          </div>
          <div className="action-row">
            <Link className="button-link secondary" to="/routines">
              Volver a Rutinas
            </Link>
          </div>
        </div>
      </div>

      {assignFeedback ? <p className="section-copy">{assignFeedback}</p> : null}

      <div className="kpi-grid">
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">fitness_center</span>
            <span className="kpi-trend">Backend</span>
          </div>
          <div>
            <p className="kpi-label">Rutinas</p>
            <p className="kpi-value">{routines.length}</p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">bolt</span>
            <span className="kpi-trend">Templates</span>
          </div>
          <div>
            <p className="kpi-label">Plantillas disponibles</p>
            <p className="kpi-value">{templates.length}</p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">assignment</span>
            <span className="kpi-trend">Catalogo</span>
          </div>
          <div>
            <p className="kpi-label">Ejercicios disponibles</p>
            <p className="kpi-value">{exercises.length}</p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">history</span>
            <span className="kpi-trend">Versiones</span>
          </div>
          <div>
            <p className="kpi-label">Versiones activas</p>
            <p className="kpi-value">{versionCount}</p>
          </div>
        </article>
      </div>

      <section className="glass-panel">
        <div className="panel-header">
          <h2>Rutinas prearmadas</h2>
          <span className="chip active">{templates.length} plantillas</span>
        </div>
        {templates.length ? (
          <ul className="timeline">
            {templates.map((template) => {
              const latest = template.versions.at(0);
              return (
                <li key={template.id}>
                  <div className="row-between">
                    <div>
                      <strong>{template.name}</strong>
                      <p className="muted">{template.description ?? "Sin descripcion"}</p>
                      <span className="muted">
                        {latest?.exercises.map((item) => item.exercise.name).join(", ") ||
                          "Sin ejercicios cargados"}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={!organization || cloningTemplateId === template.id}
                      onClick={() => void useTemplate(template.id)}
                    >
                      {cloningTemplateId === template.id ? "Copiando..." : "Usar plantilla"}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="muted">Todavia no hay plantillas de rutina cargadas.</p>
        )}
      </section>

      <details className="quick-form">
        <summary>Crear rutina desde cero</summary>
        <form className="form-grid" onSubmit={(event) => void createBlankRoutine(event)}>
          <Input label="Nombre" name="name" required />
          <Input label="Descripcion" name="description" />
          <div className="form-actions">
            <button type="submit">Crear rutina</button>
          </div>
        </form>
      </details>

      <section className="glass-panel">
        <div className="panel-header">
          <h2>Tus rutinas</h2>
          <span className="chip active">{routines.length} rutinas</span>
        </div>
        {routines.length ? (
          <div style={{ display: "grid", gap: "var(--space-4)" }}>
            {routines.map((routine) => {
              const isOpen = openRoutineId === routine.id;
              return (
                <div className="glass-panel" key={routine.id}>
                  <div className="row-between">
                    <div>
                      <strong>{routine.name}</strong>
                      <p className="muted">{routine.description ?? "Sin descripcion"}</p>
                    </div>
                    <div className="subtle-actions">
                      <button type="button" onClick={() => setAssignRoutineId(routine.id)}>
                        Asignar a alumno
                      </button>
                      <button type="button" onClick={() => void openRoutine(routine)}>
                        {isOpen ? "Cerrar" : "Editar"}
                      </button>
                    </div>
                  </div>

                  {isOpen ? (
                    <div style={{ marginTop: "var(--space-4)" }}>
                      {openLoading ? (
                        <p className="muted">Cargando ejercicios...</p>
                      ) : !openVersion ? (
                        <p className="muted">
                          Esta rutina no tiene una version activa todavia. Volve a crearla desde
                          "Crear rutina desde cero" para poder editarla.
                        </p>
                      ) : (
                        <>
                          {sortedOpenExercises.length ? (
                            <ul className="timeline compact">
                              {sortedOpenExercises.map((item, index) => (
                                <li key={item.id}>
                                  {editingItemId === item.id ? (
                                    <div className="form-grid">
                                      <strong className="wide">{item.exercise.name}</strong>
                                      <Input
                                        label="Series"
                                        type="number"
                                        value={draft.sets}
                                        onChange={(event) =>
                                          setDraft((current) => ({
                                            ...current,
                                            sets: event.target.value
                                          }))
                                        }
                                      />
                                      <Input
                                        label="Reps"
                                        value={draft.reps}
                                        onChange={(event) =>
                                          setDraft((current) => ({
                                            ...current,
                                            reps: event.target.value
                                          }))
                                        }
                                      />
                                      <Input
                                        label="Peso sugerido"
                                        value={draft.suggestedWeight}
                                        onChange={(event) =>
                                          setDraft((current) => ({
                                            ...current,
                                            suggestedWeight: event.target.value
                                          }))
                                        }
                                      />
                                      <Input
                                        label="Descanso (seg)"
                                        type="number"
                                        value={draft.restSeconds}
                                        onChange={(event) =>
                                          setDraft((current) => ({
                                            ...current,
                                            restSeconds: event.target.value
                                          }))
                                        }
                                      />
                                      <Input
                                        label="Tempo"
                                        value={draft.tempo}
                                        onChange={(event) =>
                                          setDraft((current) => ({
                                            ...current,
                                            tempo: event.target.value
                                          }))
                                        }
                                      />
                                      <Input
                                        label="Bloque"
                                        placeholder="superset/circuit"
                                        value={draft.blockType}
                                        onChange={(event) =>
                                          setDraft((current) => ({
                                            ...current,
                                            blockType: event.target.value
                                          }))
                                        }
                                      />
                                      <Input
                                        label="Grupo superserie"
                                        placeholder="A, B..."
                                        value={draft.supersetGroup}
                                        onChange={(event) =>
                                          setDraft((current) => ({
                                            ...current,
                                            supersetGroup: event.target.value
                                          }))
                                        }
                                      />
                                      <Select
                                        label="Progresion"
                                        value={draft.progressionType}
                                        onChange={(event) =>
                                          setDraft((current) => ({
                                            ...current,
                                            progressionType: event.target.value
                                          }))
                                        }
                                        options={[
                                          { label: "Sin progresion", value: "NONE" },
                                          { label: "Lineal", value: "LINEAR" },
                                          { label: "Doble progresion", value: "DOUBLE" },
                                          { label: "Greyskull LP", value: "GREYSKULL" }
                                        ]}
                                      />
                                      <Input
                                        label="Observaciones"
                                        value={draft.notes}
                                        onChange={(event) =>
                                          setDraft((current) => ({
                                            ...current,
                                            notes: event.target.value
                                          }))
                                        }
                                      />
                                      <div className="form-actions">
                                        <button
                                          type="button"
                                          onClick={() => void saveEdit(item.id)}
                                        >
                                          Guardar
                                        </button>
                                        <button type="button" onClick={cancelEdit}>
                                          Cancelar
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="row-between">
                                      <div>
                                        <strong>
                                          {item.order}. {item.exercise.name}
                                        </strong>
                                        <span className="muted">
                                          {item.sets ? `${item.sets} series` : "Series libres"}
                                          {item.reps ? ` x ${item.reps} reps` : ""}
                                          {item.suggestedWeight ? ` - ${item.suggestedWeight}` : ""}
                                          {item.restSeconds
                                            ? ` - descanso ${item.restSeconds}s`
                                            : ""}
                                        </span>
                                      </div>
                                      <div className="subtle-actions">
                                        <button
                                          className="icon-button"
                                          type="button"
                                          title="Subir"
                                          disabled={index === 0}
                                          onClick={() => void moveItem(item, "up")}
                                        >
                                          <span className="material-symbols-outlined">
                                            arrow_upward
                                          </span>
                                        </button>
                                        <button
                                          className="icon-button"
                                          type="button"
                                          title="Bajar"
                                          disabled={index === sortedOpenExercises.length - 1}
                                          onClick={() => void moveItem(item, "down")}
                                        >
                                          <span className="material-symbols-outlined">
                                            arrow_downward
                                          </span>
                                        </button>
                                        <button
                                          className="icon-button"
                                          type="button"
                                          title="Editar"
                                          onClick={() => startEdit(item)}
                                        >
                                          <span className="material-symbols-outlined">edit</span>
                                        </button>
                                        <button
                                          className="icon-button"
                                          type="button"
                                          title="Quitar de la rutina"
                                          onClick={() => void removeItem(item.id)}
                                        >
                                          <span className="material-symbols-outlined">delete</span>
                                        </button>
                                      </div>
                                    </div>
                                  )}
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <EmptyState title="Esta rutina todavia no tiene ejercicios. Agrega el primero abajo." />
                          )}

                          {openVersion ? (
                            <details className="quick-form" open>
                              <summary>Agregar ejercicio del catalogo</summary>
                              <form
                                className="form-grid"
                                onSubmit={(event) => void addExercise(event)}
                              >
                                <Input
                                  label="Buscar en el catalogo"
                                  placeholder="Nombre, musculo o categoria..."
                                  value={exerciseFilter}
                                  onChange={(event) => setExerciseFilter(event.target.value)}
                                />
                                <Select
                                  label="Ejercicio"
                                  value={selectedExerciseId}
                                  onChange={(event) => setSelectedExerciseId(event.target.value)}
                                  options={filteredExercises.map((exercise) => ({
                                    label: `${exercise.name} (${exercise.muscleGroup})`,
                                    value: exercise.id
                                  }))}
                                />
                                <Input label="Series" name="sets" type="number" />
                                <Input label="Reps" name="reps" placeholder="8-10" />
                                <Input
                                  label="Peso sugerido"
                                  name="suggestedWeight"
                                  placeholder="20kg"
                                />
                                <Input label="Descanso (seg)" name="restSeconds" type="number" />
                                <Input label="Tempo" name="tempo" />
                                <Input
                                  label="Bloque"
                                  name="blockType"
                                  placeholder="superset/circuit"
                                />
                                <Input
                                  label="Grupo superserie"
                                  name="supersetGroup"
                                  placeholder="A, B..."
                                />
                                <Select
                                  label="Progresion automatica"
                                  name="progressionType"
                                  options={[
                                    { label: "Sin progresion", value: "NONE" },
                                    { label: "Lineal", value: "LINEAR" },
                                    { label: "Doble progresion", value: "DOUBLE" },
                                    { label: "Greyskull LP", value: "GREYSKULL" }
                                  ]}
                                />
                                <Input label="Observaciones" name="notes" />
                                <div className="form-actions">
                                  <button type="submit" disabled={!selectedExerciseId}>
                                    Agregar ejercicio
                                  </button>
                                </div>
                              </form>
                            </details>
                          ) : null}
                        </>
                      )}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState title="Todavia no creaste ninguna rutina. Empeza desde cero o usa una plantilla." />
        )}
      </section>

      <Modal
        title="Asignar rutina a un alumno"
        open={assignRoutineId !== null}
        onClose={() => setAssignRoutineId(null)}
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
          <p className="section-copy">Si el alumno ya tenia una rutina activa, queda cancelada.</p>
          <div className="form-actions">
            <button type="submit" disabled={!selectedStudentId}>
              Asignar rutina
            </button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
