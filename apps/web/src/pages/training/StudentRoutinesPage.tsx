import type { FormEvent } from "react";
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { Badge } from "../../shared/components/Badge";
import { EmptyState } from "../../shared/components/EmptyState";
import { EntitySelect } from "../../shared/components/EntitySelect";
import { KpiCard } from "../../shared/components/KpiCard";
import { MemberCell } from "../../shared/components/MemberCell";
import { Modal } from "../../shared/components/Modal";
import { Table } from "../../shared/components/Table";
import { apiClient } from "../../shared/http/http-client";
import { useCurrentOrganization } from "../operations/use-current-organization";
import type { PagedResult, Routine } from "./training-types";
import { unwrapPaged } from "./training-types";

type StudentRoutineRow = {
  id: string;
  firstName: string;
  lastName: string;
  email?: string | null;
  status: string;
  assignment: {
    id: string;
    routineId: string;
    routineVersionId: string;
    routineName: string;
    startsAt: string;
  } | null;
};

/**
 * Sección Rutinas centrada en el alumno: la lista de todos los alumnos con su
 * rutina asignada y acciones directas (cambiar, personalizar, quitar).
 * La creación/edición de rutinas vive detrás de "Gestionar rutinas".
 */
export function StudentRoutinesPage(): React.ReactElement {
  const organization = useCurrentOrganization();
  const navigate = useNavigate();
  const [rows, setRows] = useState<StudentRoutineRow[]>([]);
  const [changeFor, setChangeFor] = useState<StudentRoutineRow | null>(null);
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [selectedRoutine, setSelectedRoutine] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const reload = useCallback(() => {
    if (!organization) return;
    void apiClient
      .get<StudentRoutineRow[]>(`/training/student-routines?organizationId=${organization.id}`)
      .then(setRows);
  }, [organization]);

  useEffect(() => {
    reload();
  }, [reload]);

  useEffect(() => {
    if (!changeFor || !organization) return;
    void apiClient
      .get<Routine[] | PagedResult<Routine>>(
        `/training/routines?organizationId=${organization.id}&limit=200`
      )
      .then((result) => setRoutines(unwrapPaged(result)));
  }, [changeFor, organization]);

  const filtered = rows.filter((row) =>
    `${row.firstName} ${row.lastName}`.toLowerCase().includes(search.trim().toLowerCase())
  );
  const withRoutine = rows.filter((row) => row.assignment).length;

  async function changeRoutine(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!organization || !changeFor || !selectedRoutine) return;
    await apiClient.post("/training/assignments", {
      organizationId: organization.id,
      routineId: selectedRoutine,
      studentId: changeFor.id,
      startsAt: new Date().toISOString()
    });
    setChangeFor(null);
    setSelectedRoutine("");
    reload();
  }

  async function personalize(row: StudentRoutineRow): Promise<void> {
    if (!organization || !row.assignment) return;
    setBusyId(row.id);
    try {
      const routine = await apiClient.post<{ id: string }>(
        `/training/routines/${row.assignment.routineId}/personalize`,
        { organizationId: organization.id, studentId: row.id }
      );
      void navigate(`/routines/manage?open=${routine.id}`);
    } finally {
      setBusyId(null);
    }
  }

  async function removeRoutine(row: StudentRoutineRow): Promise<void> {
    if (!organization || !row.assignment) return;
    setBusyId(row.id);
    try {
      await apiClient.patch(`/training/assignments/${row.assignment.id}`, {
        organizationId: organization.id,
        status: "CANCELLED"
      });
      reload();
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="page-surface">
      <div className="surface-hero">
        <p className="section-kicker">Entrenamiento</p>
        <div className="page-header">
          <div>
            <h1>Rutinas</h1>
            <p className="section-copy">
              Cada alumno con su rutina asignada. Cambiala, personalizala para el o quitala sin
              salir de esta vista.
            </p>
          </div>
          <div className="action-row">
            <input
              placeholder="Buscar alumno"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <Link className="button-link secondary" to="/routines/manage">
              Gestionar rutinas
            </Link>
            <Link className="button-link" to="/routines/manage">
              Crear rutina
            </Link>
          </div>
        </div>
      </div>

      <div className="kpi-grid">
        <KpiCard icon="groups" trend="Activos" label="Alumnos" value={rows.length} />
        <KpiCard
          icon="assignment_turned_in"
          trend="Cubiertos"
          label="Con rutina"
          value={withRoutine}
        />
        <KpiCard
          icon="assignment_late"
          trend="Pendientes"
          label="Sin rutina"
          value={rows.length - withRoutine}
        />
        <KpiCard
          icon="percent"
          trend="Cobertura"
          label="% con rutina"
          value={rows.length ? `${Math.round((withRoutine / rows.length) * 100)}%` : "0%"}
        />
      </div>

      <section className="table-panel">
        {filtered.length === 0 ? (
          <EmptyState
            title="No hay alumnos para mostrar"
            description="Crea alumnos desde la seccion Alumnos y asignales una rutina desde aca."
          />
        ) : (
          <Table columns={["Alumno", "Rutina asignada", "Desde", "Acciones"]}>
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
                    <strong>{row.assignment.routineName}</strong>
                  ) : (
                    <Badge>Sin rutina</Badge>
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
                        <button
                          type="button"
                          disabled={busyId === row.id}
                          onClick={() => void personalize(row)}
                        >
                          {busyId === row.id ? "Clonando..." : "Personalizar"}
                        </button>
                        <button
                          type="button"
                          disabled={busyId === row.id}
                          onClick={() => void removeRoutine(row)}
                        >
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
        title={
          changeFor ? `Rutina para ${changeFor.firstName} ${changeFor.lastName}` : "Elegir rutina"
        }
        open={changeFor !== null}
        onClose={() => setChangeFor(null)}
      >
        <form className="form-grid" onSubmit={(event) => void changeRoutine(event)}>
          <EntitySelect
            label="Rutina"
            options={routines.map((routine) => ({ id: routine.id, label: routine.name }))}
            value={selectedRoutine}
            onChange={setSelectedRoutine}
            required
          />
          <p className="section-copy">
            La rutina activa anterior queda cancelada automaticamente. Para editarla a medida del
            alumno, usa "Personalizar" despues de asignarla.
          </p>
          <div className="form-actions">
            <button type="submit" disabled={!selectedRoutine}>
              Asignar rutina
            </button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
