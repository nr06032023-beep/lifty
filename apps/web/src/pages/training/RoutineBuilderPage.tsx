import type { FormEvent } from "react";
import { useEffect, useMemo, useState } from "react";

import { Input } from "../../shared/components/Input";
import { Table } from "../../shared/components/Table";
import { getFormString } from "../../shared/forms/form-data";
import { apiClient } from "../../shared/http/http-client";
import { useCurrentOrganization } from "../operations/use-current-organization";
import type { Routine } from "./training-types";

export function RoutineBuilderPage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const [routines, setRoutines] = useState<Routine[]>([]);

  useEffect(() => {
    if (!organization) return;

    void apiClient
      .get<Routine[]>(`/training/routines?organizationId=${organization.id}`)
      .then(setRoutines);
  }, [organization]);

  const versionCount = useMemo(
    () => routines.reduce((total, routine) => total + routine.versions.length, 0),
    [routines]
  );

  async function create(event: FormEvent<HTMLFormElement>): Promise<void> {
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
  }

  async function addExercise(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    await apiClient.post(
      `/training/routine-versions/${getFormString(form, "routineVersionId")}/exercises`,
      {
        exerciseId: getFormString(form, "exerciseId"),
        order: Number(getFormString(form, "order")),
        sets: Number(getFormString(form, "sets")),
        reps: getFormString(form, "reps"),
        suggestedWeight: getFormString(form, "suggestedWeight"),
        restSeconds: Number(getFormString(form, "restSeconds")),
        tempo: getFormString(form, "tempo"),
        notes: getFormString(form, "notes"),
        blockType: getFormString(form, "blockType")
      }
    );

    event.currentTarget.reset();
  }

  return (
    <section className="page-surface">
      <div className="surface-hero">
        <p className="section-kicker">Entrenamiento</p>
        <div className="page-header">
          <div>
            <h1>Constructor de rutinas</h1>
            <p className="section-copy">
              Rutinas, versiones y bloques de ejercicios con estructura de trabajo para
              entrenadores.
            </p>
          </div>
        </div>
      </div>

      <div className="kpi-grid">
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">exercise</span>
            <span className="kpi-trend">Backend</span>
          </div>
          <div>
            <p className="kpi-label">Rutinas</p>
            <p className="kpi-value">{routines.length}</p>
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
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">bolt</span>
            <span className="kpi-trend">Ready</span>
          </div>
          <div>
            <p className="kpi-label">Publicables</p>
            <p className="kpi-value">
              {routines.filter((routine) => routine.versions.length).length}
            </p>
          </div>
        </article>
        <article className="kpi-card">
          <div className="kpi-card__top">
            <span className="kpi-icon material-symbols-outlined">assignment</span>
            <span className="kpi-trend">Detalle</span>
          </div>
          <div>
            <p className="kpi-label">Ejercicios vinculados</p>
            <p className="kpi-value">-</p>
          </div>
        </article>
      </div>

      <section className="table-panel">
        <div className="data-toolbar">
          <span className="chip active">{routines.length} rutinas</span>
          <span className="muted">Listado real de rutinas y versiones disponibles.</span>
        </div>
        <Table columns={["Rutina", "Version actual", "Version ID"]}>
          {routines.map((routine) => (
            <tr key={routine.id}>
              <td>
                <div className="member-cell">
                  <span className="avatar">{routine.name.at(0)}</span>
                  <div>
                    <strong>{routine.name}</strong>
                    <p className="muted">{routine.description ?? "Sin descripcion"}</p>
                  </div>
                </div>
              </td>
              <td>{routine.versions.at(0)?.version ?? "-"}</td>
              <td>{routine.versions.at(0)?.id ?? "-"}</td>
            </tr>
          ))}
        </Table>
      </section>

      <section className="glass-panel">
        <div className="panel-header">
          <h2>Versiones recientes</h2>
          <span className="chip active">{versionCount} versiones</span>
        </div>
        {versionCount ? (
          <ul className="timeline">
            {routines
              .flatMap((routine) =>
                routine.versions.map((version) => ({ routineName: routine.name, version }))
              )
              .slice(0, 6)
              .map((item) => (
                <li key={item.version.id}>
                  <strong>{item.routineName}</strong>
                  <span className="muted">
                    Version {item.version.version} - {item.version.id}
                  </span>
                </li>
              ))}
          </ul>
        ) : (
          <p className="muted">Todavia no hay versiones disponibles.</p>
        )}
      </section>

      <details className="quick-form">
        <summary>Crear rutina</summary>
        <form className="form-grid" onSubmit={(event) => void create(event)}>
          <Input label="Nombre" name="name" required />
          <Input label="Descripcion" name="description" />
          <div className="form-actions">
            <button type="submit">Crear rutina</button>
          </div>
        </form>
      </details>
      <details className="quick-form">
        <summary>Agregar ejercicio a version</summary>
        <form className="form-grid" onSubmit={(event) => void addExercise(event)}>
          <Input label="Version ID" name="routineVersionId" required />
          <Input label="Ejercicio ID" name="exerciseId" required />
          <Input label="Orden" name="order" type="number" required />
          <Input label="Series" name="sets" type="number" />
          <Input label="Reps" name="reps" />
          <Input label="Peso sugerido" name="suggestedWeight" />
          <Input label="Descanso" name="restSeconds" type="number" />
          <Input label="Tempo" name="tempo" />
          <Input label="Bloque" name="blockType" placeholder="superset/circuit" />
          <Input label="Observaciones" name="notes" />
          <div className="form-actions">
            <button type="submit">Agregar ejercicio</button>
          </div>
        </form>
      </details>
    </section>
  );
}
