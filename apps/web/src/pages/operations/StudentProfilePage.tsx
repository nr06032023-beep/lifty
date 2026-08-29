import type { FormEvent } from "react";
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { Badge } from "../../shared/components/Badge";
import { EntitySelect } from "../../shared/components/EntitySelect";
import { EmptyState } from "../../shared/components/EmptyState";
import { Input } from "../../shared/components/Input";
import { KpiCard } from "../../shared/components/KpiCard";
import { Loader } from "../../shared/components/Loader";
import { Modal } from "../../shared/components/Modal";
import { Select } from "../../shared/components/Select";
import { Table } from "../../shared/components/Table";
import { Tabs } from "../../shared/components/Tabs";
import { getFormString } from "../../shared/forms/form-data";
import { apiClient } from "../../shared/http/http-client";
import type { NutritionAssignmentDetail } from "../training/nutrition-shared";
import { NutritionMealsView } from "../training/nutrition-shared";
import type { PagedResult, Routine, RoutineVersionDetail } from "../training/training-types";
import { unwrapPaged } from "../training/training-types";
import { useCurrentOrganization } from "./use-current-organization";

// ─── Tipos del perfil ────────────────────────────────────────────────────────

type ProfileAssignment = {
  id: string;
  routineId: string;
  routineVersionId: string;
  startsAt: string;
  routine: { id: string; name: string; description?: string | null };
};

type ProfileNutritionAssignment = {
  id: string;
  nutritionPlanId: string;
  startsAt: string;
  nutritionPlan: { id: string; name: string; objective?: string | null };
};

type StudentProfile = {
  id: string;
  firstName: string;
  lastName: string;
  email?: string | null;
  phone?: string | null;
  status: string;
  notes?: string | null;
  hasAccess: boolean;
  memberships: Array<{
    id: string;
    status: string;
    expiresAt: string;
    plan: { name: string };
  }>;
  attendances: Array<{ id: string; occurredAt: string; method: string }>;
  routineAssignments: ProfileAssignment[];
  nutritionAssignments: ProfileNutritionAssignment[];
  workoutSessions: Array<{
    id: string;
    status: string;
    startedAt: string;
    _count: { sets: number };
  }>;
  fitnessGoals: Array<{ id: string; title: string; type: string; target?: string | null }>;
};

type WorkoutDetail = {
  id: string;
  status: string;
  startedAt: string;
  completedAt?: string | null;
  notes?: string | null;
  sets: Array<{
    id: string;
    setNumber: number;
    reps?: number | null;
    weight?: number | null;
    rpe?: number | null;
    exercise: { name: string };
  }>;
};

type Progress = {
  completedWorkouts: number;
  totalVolume: number;
  setsLogged: number;
  metrics: Array<{ id: string; bodyWeight?: number | null; recordedAt: string }>;
  periodComparison: {
    current: PeriodSummary;
    previous: PeriodSummary;
  };
};

type PeriodSummary = {
  workouts: number;
  totalVolume: number;
  setsLogged: number;
  totalMinutes: number;
  avgWeight: number;
  maxWeight: number;
};

type Assessment = {
  id: string;
  title?: string | null;
  weight?: number | null;
  height?: number | null;
  bodyFat?: number | null;
  muscleMass?: number | null;
  observations?: string | null;
  assessedAt: string;
  trainer?: { firstName: string; lastName: string } | null;
};

type Goal = { id: string; title: string; type: string; target?: string | null; status: string };
type Comment = { id: string; authorType: string; message: string; createdAt: string };
type NutritionPlanOption = { id: string; name: string; objective?: string | null };

const TABS = [
  "Resumen",
  "Rutina",
  "Sesiones",
  "Progreso",
  "Nutricion",
  "Evaluaciones",
  "Objetivos"
] as const;
type TabName = (typeof TABS)[number];

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

// ─── Página ──────────────────────────────────────────────────────────────────

export function StudentProfilePage(): React.ReactElement {
  const { id } = useParams<{ id: string }>();
  const organization = useCurrentOrganization();
  const navigate = useNavigate();
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [tab, setTab] = useState<TabName>("Resumen");
  const [error, setError] = useState("");

  const reload = useCallback(() => {
    if (!organization || !id) return;
    void apiClient
      .get<StudentProfile>(`/operations/students/${id}?organizationId=${organization.id}`)
      .then(setStudent)
      .catch(() => setError("No se pudo cargar el alumno."));
  }, [organization, id]);

  useEffect(() => {
    reload();
  }, [reload]);

  if (error) return <EmptyState title="Alumno no encontrado" description={error} />;
  if (!student || !organization || !id) return <Loader />;

  const assignment = student.routineAssignments.at(0) ?? null;
  const nutrition = student.nutritionAssignments.at(0) ?? null;

  async function removeStudent(): Promise<void> {
    if (!student || !organization) return;
    if (
      !window.confirm(
        `Dar de baja a ${student.firstName} ${student.lastName}? Queda archivado, no se borra su historial.`
      )
    ) {
      return;
    }
    await apiClient.delete(`/operations/students/${student.id}?organizationId=${organization.id}`);
    void navigate("/students");
  }

  return (
    <section className="page-surface">
      <div className="surface-hero">
        <p className="section-kicker">Perfil de alumno</p>
        <div className="page-header">
          <div>
            <h1>
              {student.firstName} {student.lastName}
            </h1>
            <p className="section-copy">
              {student.email ?? "Sin email"} · {student.phone ?? "Sin telefono"} ·{" "}
              <Badge>{student.status}</Badge>
              {student.hasAccess ? <Badge>Portal activo</Badge> : <Badge>Sin acceso</Badge>}
            </p>
          </div>
          <div className="action-row">
            <Link className="button-link" to="/students">
              Volver a alumnos
            </Link>
            <button type="button" onClick={() => void removeStudent()}>
              Dar de baja
            </button>
          </div>
        </div>
      </div>

      <Tabs
        tabs={TABS.map((name) => ({
          label: name,
          active: tab === name,
          onSelect: () => setTab(name)
        }))}
      />

      {tab === "Resumen" ? (
        <SummaryTab organizationId={organization.id} student={student} onChanged={reload} />
      ) : null}
      {tab === "Rutina" ? (
        <RoutineTab
          organizationId={organization.id}
          studentId={id}
          assignment={assignment}
          onChanged={reload}
        />
      ) : null}
      {tab === "Sesiones" ? <SessionsTab organizationId={organization.id} studentId={id} /> : null}
      {tab === "Progreso" ? <ProgressTab organizationId={organization.id} studentId={id} /> : null}
      {tab === "Nutricion" ? (
        <NutritionTab
          organizationId={organization.id}
          studentId={id}
          assignment={nutrition}
          onChanged={reload}
        />
      ) : null}
      {tab === "Evaluaciones" ? (
        <AssessmentsTab organizationId={organization.id} studentId={id} />
      ) : null}
      {tab === "Objetivos" ? <GoalsTab organizationId={organization.id} studentId={id} /> : null}
    </section>
  );
}

// ─── Resumen ─────────────────────────────────────────────────────────────────

function SummaryTab({
  organizationId,
  student,
  onChanged
}: {
  organizationId: string;
  student: StudentProfile;
  onChanged: () => void;
}): React.ReactElement {
  const [accessModal, setAccessModal] = useState<"create" | "reset" | null>(null);
  const [feedback, setFeedback] = useState("");
  const lastSession = student.workoutSessions.at(0);
  const membership = student.memberships.at(0);

  async function saveProfile(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await apiClient.patch(`/operations/students/${student.id}?organizationId=${organizationId}`, {
      organizationId,
      firstName: getFormString(form, "firstName"),
      lastName: getFormString(form, "lastName"),
      email: getFormString(form, "email") || undefined,
      phone: getFormString(form, "phone") || undefined,
      status: getFormString(form, "status"),
      notes: getFormString(form, "notes") || undefined
    });
    setFeedback("Datos guardados.");
    onChanged();
  }

  async function submitAccess(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = getFormString(form, "password");
    const path =
      accessModal === "create"
        ? `/operations/students/${student.id}/access`
        : `/operations/students/${student.id}/reset-password`;
    try {
      await apiClient.post(path, { organizationId, password });
      setFeedback(
        accessModal === "create"
          ? "Acceso al portal creado. El alumno ya puede iniciar sesion con su email."
          : "Contrasena reseteada y sesiones cerradas."
      );
      setAccessModal(null);
      onChanged();
    } catch {
      setFeedback("No se pudo completar la operacion. Verifica que el alumno tenga email.");
    }
  }

  return (
    <>
      <div className="kpi-grid">
        <KpiCard
          icon="fitness_center"
          trend="30 dias"
          label="Sesiones recientes"
          value={student.workoutSessions.length}
        />
        <KpiCard
          icon="event_available"
          trend="Ultima sesion"
          label="Ultimo entrenamiento"
          value={lastSession ? formatDate(lastSession.startedAt) : "Sin registros"}
        />
        <KpiCard
          icon="card_membership"
          trend={membership ? membership.status : "Sin plan"}
          label="Membresia"
          value={membership ? membership.plan.name : "-"}
        />
        <KpiCard
          icon="qr_code_scanner"
          trend="Historial"
          label="Asistencias"
          value={student.attendances.length}
        />
      </div>

      <section className="table-panel">
        <div className="data-toolbar">
          <h2>Acceso al portal del alumno</h2>
          <div className="action-row">
            {student.hasAccess ? (
              <button type="button" onClick={() => setAccessModal("reset")}>
                Resetear contrasena
              </button>
            ) : (
              <button type="button" onClick={() => setAccessModal("create")}>
                Crear acceso
              </button>
            )}
          </div>
        </div>
        <p className="section-copy">
          {student.hasAccess
            ? "El alumno puede iniciar sesion en el portal con su email y ver su rutina, registrar entrenamientos y seguir su progreso."
            : "El alumno todavia no tiene credenciales. Crea el acceso para que use el portal en cada entrenamiento."}
        </p>
        {feedback ? <p className="section-copy">{feedback}</p> : null}
      </section>

      <details className="quick-form" open>
        <summary>Datos del alumno</summary>
        <form className="form-grid" onSubmit={(event) => void saveProfile(event)}>
          <Input label="Nombre" name="firstName" defaultValue={student.firstName} required />
          <Input label="Apellido" name="lastName" defaultValue={student.lastName} required />
          <Input label="Email" name="email" defaultValue={student.email ?? ""} />
          <Input label="Telefono" name="phone" defaultValue={student.phone ?? ""} />
          <Select
            label="Estado"
            name="status"
            defaultValue={student.status}
            options={[
              { label: "Activo", value: "ACTIVE" },
              { label: "Suspendido", value: "SUSPENDED" },
              { label: "Baja", value: "DROPPED" }
            ]}
          />
          <Input label="Notas" name="notes" defaultValue={student.notes ?? ""} />
          <div className="form-actions">
            <button type="submit">Guardar cambios</button>
          </div>
        </form>
      </details>

      <Modal
        title={accessModal === "create" ? "Crear acceso al portal" : "Resetear contrasena"}
        open={accessModal !== null}
        onClose={() => setAccessModal(null)}
      >
        <form className="form-grid" onSubmit={(event) => void submitAccess(event)}>
          <p className="section-copy">
            {accessModal === "create"
              ? `Se creara un usuario con el email ${student.email ?? "(sin email)"} y la contrasena que definas.`
              : "Define la nueva contrasena. Las sesiones activas del alumno se cierran."}
          </p>
          <Input label="Contrasena (minimo 8 caracteres)" name="password" minLength={8} required />
          <div className="form-actions">
            <button type="submit">
              {accessModal === "create" ? "Crear acceso" : "Resetear contrasena"}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}

// ─── Rutina ──────────────────────────────────────────────────────────────────

function RoutineTab({
  organizationId,
  studentId,
  assignment,
  onChanged
}: {
  organizationId: string;
  studentId: string;
  assignment: ProfileAssignment | null;
  onChanged: () => void;
}): React.ReactElement {
  const navigate = useNavigate();
  const [version, setVersion] = useState<RoutineVersionDetail | null>(null);
  const [changeOpen, setChangeOpen] = useState(false);
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [selectedRoutine, setSelectedRoutine] = useState("");

  useEffect(() => {
    if (!assignment) {
      setVersion(null);
      return;
    }
    void apiClient
      .get<RoutineVersionDetail>(`/training/routine-versions/${assignment.routineVersionId}`)
      .then(setVersion);
  }, [assignment]);

  useEffect(() => {
    if (!changeOpen) return;
    void apiClient
      .get<Routine[] | PagedResult<Routine>>(
        `/training/routines?organizationId=${organizationId}&limit=200`
      )
      .then((result) => setRoutines(unwrapPaged(result)));
  }, [changeOpen, organizationId]);

  async function changeRoutine(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!selectedRoutine) return;
    await apiClient.post("/training/assignments", {
      organizationId,
      routineId: selectedRoutine,
      studentId,
      startsAt: new Date().toISOString()
    });
    setChangeOpen(false);
    setSelectedRoutine("");
    onChanged();
  }

  async function personalize(): Promise<void> {
    if (!assignment) return;
    const routine = await apiClient.post<{ id: string }>(
      `/training/routines/${assignment.routineId}/personalize`,
      { organizationId, studentId }
    );
    onChanged();
    void navigate(`/routines/manage?open=${routine.id}`);
  }

  async function removeRoutine(): Promise<void> {
    if (!assignment) return;
    await apiClient.patch(`/training/assignments/${assignment.id}`, {
      organizationId,
      status: "CANCELLED"
    });
    onChanged();
  }

  return (
    <>
      <section className="table-panel">
        <div className="data-toolbar">
          <h2>{assignment ? assignment.routine.name : "Sin rutina asignada"}</h2>
          <div className="action-row">
            <button type="button" onClick={() => setChangeOpen(true)}>
              {assignment ? "Cambiar rutina" : "Asignar rutina"}
            </button>
            {assignment ? (
              <>
                <button type="button" onClick={() => void personalize()}>
                  Personalizar y editar
                </button>
                <button type="button" onClick={() => void removeRoutine()}>
                  Quitar
                </button>
              </>
            ) : null}
          </div>
        </div>
        {assignment ? (
          <p className="section-copy">Asignada el {formatDate(assignment.startsAt)}.</p>
        ) : (
          <p className="section-copy">
            Asigna una rutina del catalogo o crea una personalizada desde{" "}
            <Link to="/routines/manage">Gestionar rutinas</Link>.
          </p>
        )}
        {version ? (
          <Table columns={["#", "Ejercicio", "Series", "Reps", "Peso sugerido", "Descanso"]}>
            {version.exercises.map((item) => (
              <tr key={item.id}>
                <td>{item.order}</td>
                <td>{item.exercise.name}</td>
                <td>{item.sets ?? "-"}</td>
                <td>{item.reps ?? "-"}</td>
                <td>{item.suggestedWeight ?? "-"}</td>
                <td>{item.restSeconds ? `${item.restSeconds}s` : "-"}</td>
              </tr>
            ))}
          </Table>
        ) : null}
      </section>

      <Modal title="Elegir rutina" open={changeOpen} onClose={() => setChangeOpen(false)}>
        <form className="form-grid" onSubmit={(event) => void changeRoutine(event)}>
          <EntitySelect
            label="Rutina"
            options={routines.map((routine) => ({ id: routine.id, label: routine.name }))}
            value={selectedRoutine}
            onChange={setSelectedRoutine}
            required
          />
          <p className="section-copy">La rutina activa anterior queda cancelada automaticamente.</p>
          <div className="form-actions">
            <button type="submit">Asignar</button>
          </div>
        </form>
      </Modal>
    </>
  );
}

// ─── Sesiones ────────────────────────────────────────────────────────────────

function SessionsTab({
  organizationId,
  studentId
}: {
  organizationId: string;
  studentId: string;
}): React.ReactElement {
  const [workouts, setWorkouts] = useState<WorkoutDetail[]>([]);

  useEffect(() => {
    void apiClient
      .get<{ data: WorkoutDetail[] }>(
        `/training/workouts?organizationId=${organizationId}&studentId=${studentId}&limit=30`
      )
      .then((result) => setWorkouts(result.data));
  }, [organizationId, studentId]);

  if (workouts.length === 0) {
    return (
      <EmptyState
        title="Sin sesiones registradas"
        description="Cuando el alumno registre entrenamientos desde el portal, van a aparecer aca con sus series, repeticiones y pesos."
      />
    );
  }

  return (
    <section className="table-panel">
      <h2>Sesiones realizadas</h2>
      {workouts.map((workout) => (
        <details className="quick-form" key={workout.id}>
          <summary>
            {formatDate(workout.startedAt)} · <Badge>{workout.status}</Badge> ·{" "}
            {workout.sets.length} series
          </summary>
          {workout.sets.length > 0 ? (
            <Table columns={["Ejercicio", "Serie", "Reps", "Peso", "RPE"]}>
              {workout.sets.map((set) => (
                <tr key={set.id}>
                  <td>{set.exercise.name}</td>
                  <td>{set.setNumber}</td>
                  <td>{set.reps ?? "-"}</td>
                  <td>{set.weight != null ? `${set.weight} kg` : "-"}</td>
                  <td>{set.rpe ?? "-"}</td>
                </tr>
              ))}
            </Table>
          ) : (
            <p className="section-copy">Sesion sin series registradas.</p>
          )}
        </details>
      ))}
    </section>
  );
}

// ─── Progreso ────────────────────────────────────────────────────────────────

function ProgressTab({
  organizationId,
  studentId
}: {
  organizationId: string;
  studentId: string;
}): React.ReactElement {
  const [progress, setProgress] = useState<Progress | null>(null);
  const [periodDays, setPeriodDays] = useState("30");

  useEffect(() => {
    void apiClient
      .get<Progress>(
        `/training/progress?organizationId=${organizationId}&studentId=${studentId}&periodDays=${periodDays}`
      )
      .then(setProgress);
  }, [organizationId, studentId, periodDays]);

  if (!progress) return <Loader />;

  const { current, previous } = progress.periodComparison;

  return (
    <>
      <div className="data-toolbar">
        <div className="segmented">
          {["7", "30", "90"].map((days) => (
            <button
              className={periodDays === days ? "active" : ""}
              key={days}
              onClick={() => setPeriodDays(days)}
              type="button"
            >
              {days} dias
            </button>
          ))}
        </div>
      </div>
      <div className="kpi-grid">
        <KpiCard
          icon="fitness_center"
          trend={`vs ${previous.workouts} previo`}
          label="Entrenamientos"
          value={current.workouts}
        />
        <KpiCard
          icon="weight"
          trend={`vs ${previous.totalVolume} kg previo`}
          label="Volumen total"
          value={`${current.totalVolume} kg`}
        />
        <KpiCard
          icon="replay"
          trend={`vs ${previous.setsLogged} previo`}
          label="Series registradas"
          value={current.setsLogged}
        />
        <KpiCard
          icon="trending_up"
          trend={`Max ${current.maxWeight} kg`}
          label="Peso promedio"
          value={`${current.avgWeight} kg`}
        />
      </div>
      <section className="table-panel">
        <h2>Peso corporal</h2>
        {progress.metrics.length > 0 ? (
          <Table columns={["Fecha", "Peso"]}>
            {progress.metrics.slice(0, 12).map((metric) => (
              <tr key={metric.id}>
                <td>{formatDate(metric.recordedAt)}</td>
                <td>{metric.bodyWeight != null ? `${metric.bodyWeight} kg` : "-"}</td>
              </tr>
            ))}
          </Table>
        ) : (
          <p className="section-copy">Sin registros de peso corporal todavia.</p>
        )}
      </section>
    </>
  );
}

// ─── Nutricion ───────────────────────────────────────────────────────────────

function NutritionTab({
  organizationId,
  studentId,
  assignment,
  onChanged
}: {
  organizationId: string;
  studentId: string;
  assignment: ProfileNutritionAssignment | null;
  onChanged: () => void;
}): React.ReactElement {
  const [changeOpen, setChangeOpen] = useState(false);
  const [plans, setPlans] = useState<NutritionPlanOption[]>([]);
  const [selectedPlan, setSelectedPlan] = useState("");
  const [detail, setDetail] = useState<NutritionAssignmentDetail | null>(null);

  useEffect(() => {
    if (!assignment) {
      setDetail(null);
      return;
    }
    void apiClient
      .get<NutritionAssignmentDetail[]>(
        `/training/nutrition-assignments?organizationId=${organizationId}&studentId=${studentId}&status=ACTIVE`
      )
      .then((result) => setDetail(result.at(0) ?? null));
  }, [assignment, organizationId, studentId]);

  useEffect(() => {
    if (!changeOpen) return;
    void apiClient
      .get<{ data: NutritionPlanOption[] }>(
        `/training/nutrition-plans?organizationId=${organizationId}&limit=200`
      )
      .then((result) => setPlans(result.data));
  }, [changeOpen, organizationId]);

  async function assignPlan(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!selectedPlan) return;
    await apiClient.post("/training/nutrition-assignments", {
      organizationId,
      nutritionPlanId: selectedPlan,
      studentId
    });
    setChangeOpen(false);
    setSelectedPlan("");
    onChanged();
  }

  async function removePlan(): Promise<void> {
    if (!assignment) return;
    await apiClient.patch(`/training/nutrition-assignments/${assignment.id}`, {
      organizationId,
      status: "CANCELLED"
    });
    onChanged();
  }

  return (
    <>
      <section className="table-panel">
        <div className="data-toolbar">
          <h2>{assignment ? assignment.nutritionPlan.name : "Sin plan de alimentacion"}</h2>
          <div className="action-row">
            <button type="button" onClick={() => setChangeOpen(true)}>
              {assignment ? "Cambiar plan" : "Asignar plan"}
            </button>
            {assignment ? (
              <>
                <Link
                  className="button-link"
                  to={`/nutrition/manage?open=${assignment.nutritionPlanId}`}
                >
                  Editar plan
                </Link>
                <button type="button" onClick={() => void removePlan()}>
                  Quitar
                </button>
              </>
            ) : null}
          </div>
        </div>
        {assignment ? (
          <p className="section-copy">Asignado el {formatDate(assignment.startsAt)}.</p>
        ) : (
          <p className="section-copy">
            Crea y gestiona planes desde <Link to="/nutrition/manage">Gestionar planes</Link>.
          </p>
        )}
        {detail?.planVersion ? <NutritionMealsView version={detail.planVersion} /> : null}
      </section>

      <NutritionDiarySection organizationId={organizationId} studentId={studentId} />

      <Modal title="Elegir plan" open={changeOpen} onClose={() => setChangeOpen(false)}>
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
            <button type="submit">Asignar</button>
          </div>
        </form>
      </Modal>
    </>
  );
}

// ─── Diario de comidas del alumno (lo que realmente comió) ───────────────────

type DiarySummary = {
  targets: {
    planName: string;
    calories?: number | null;
    proteinG?: number | null;
    carbsG?: number | null;
    fatG?: number | null;
  } | null;
  days: Array<{
    date: string;
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
    entries: Array<{
      id: string;
      foodName: string;
      mealType: string;
      quantityGrams?: number | null;
      calories: number;
      proteinG: number;
      carbsG: number;
      fatG: number;
    }>;
  }>;
};

const MEAL_LABELS: Record<string, string> = {
  BREAKFAST: "Desayuno",
  MID_MORNING: "Media manana",
  LUNCH: "Almuerzo",
  SNACK: "Merienda",
  PRE_WORKOUT: "Pre-entreno",
  POST_WORKOUT: "Post-entreno",
  DINNER: "Cena",
  OTHER: "Otra"
};

function NutritionDiarySection({
  organizationId,
  studentId
}: {
  organizationId: string;
  studentId: string;
}): React.ReactElement {
  const [summary, setSummary] = useState<DiarySummary | null>(null);
  const [days, setDays] = useState("7");

  useEffect(() => {
    void apiClient
      .get<DiarySummary>(
        `/training/nutrition-summary?organizationId=${organizationId}&studentId=${studentId}&days=${days}`
      )
      .then(setSummary);
  }, [organizationId, studentId, days]);

  return (
    <section className="table-panel">
      <div className="data-toolbar">
        <h2>Registro de comidas del alumno</h2>
        <div className="segmented">
          {["7", "14", "30"].map((value) => (
            <button
              className={days === value ? "active" : ""}
              key={value}
              onClick={() => setDays(value)}
              type="button"
            >
              {value} dias
            </button>
          ))}
        </div>
      </div>
      {summary?.targets?.calories ? (
        <p className="section-copy">
          Objetivo diario ({summary.targets.planName}): {summary.targets.calories} kcal
          {summary.targets.proteinG ? ` · ${summary.targets.proteinG}g proteina` : ""}
          {summary.targets.carbsG ? ` · ${summary.targets.carbsG}g carbohidratos` : ""}
          {summary.targets.fatG ? ` · ${summary.targets.fatG}g grasas` : ""}
        </p>
      ) : (
        <p className="section-copy">
          El plan asignado no tiene objetivos de calorias/macros: definilos al editar el plan para
          medir adherencia.
        </p>
      )}
      {!summary || summary.days.length === 0 ? (
        <p className="section-copy">
          El alumno todavia no registro comidas en este periodo. El registro lo hace desde su
          portal, en la pestana Nutricion.
        </p>
      ) : (
        summary.days.map((day) => {
          const adherence = summary.targets?.calories
            ? Math.round((day.calories / summary.targets.calories) * 100)
            : null;
          return (
            <details className="quick-form" key={day.date}>
              <summary>
                {new Date(`${day.date}T12:00:00`).toLocaleDateString("es-AR", {
                  weekday: "long",
                  day: "2-digit",
                  month: "short"
                })}{" "}
                · {day.calories} kcal · {day.proteinG}g P · {day.carbsG}g C · {day.fatG}g G
                {adherence != null ? ` · ${adherence}% del objetivo` : ""}
              </summary>
              <Table columns={["Comida", "Alimento", "Cantidad", "Calorias", "P/C/G"]}>
                {day.entries.map((entry) => (
                  <tr key={entry.id}>
                    <td>{MEAL_LABELS[entry.mealType] ?? entry.mealType}</td>
                    <td>{entry.foodName}</td>
                    <td>{entry.quantityGrams ? `${entry.quantityGrams} g` : "-"}</td>
                    <td>{entry.calories} kcal</td>
                    <td>
                      {entry.proteinG}g / {entry.carbsG}g / {entry.fatG}g
                    </td>
                  </tr>
                ))}
              </Table>
            </details>
          );
        })
      )}
    </section>
  );
}

// ─── Evaluaciones ────────────────────────────────────────────────────────────

function AssessmentsTab({
  organizationId,
  studentId
}: {
  organizationId: string;
  studentId: string;
}): React.ReactElement {
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    void apiClient
      .get<{ data: Assessment[] }>(
        `/training/assessments?organizationId=${organizationId}&studentId=${studentId}`
      )
      .then((result) => setAssessments(result.data));
  }, [organizationId, studentId, refresh]);

  async function create(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const numeric = (name: string): number | undefined => {
      const value = getFormString(form, name);
      return value ? Number(value) : undefined;
    };
    await apiClient.post("/training/assessments", {
      organizationId,
      studentId,
      title: getFormString(form, "title") || undefined,
      weight: numeric("weight"),
      height: numeric("height"),
      bodyFat: numeric("bodyFat"),
      muscleMass: numeric("muscleMass"),
      observations: getFormString(form, "observations") || undefined
    });
    event.currentTarget.reset();
    setRefresh((value) => value + 1);
  }

  return (
    <>
      <section className="table-panel">
        <h2>Evaluaciones y notas del entrenador</h2>
        {assessments.length === 0 ? (
          <p className="section-copy">Todavia no hay evaluaciones para este alumno.</p>
        ) : (
          assessments.map((assessment) => (
            <details className="quick-form" key={assessment.id}>
              <summary>
                {formatDate(assessment.assessedAt)} · {assessment.title ?? "Evaluacion"}
                {assessment.trainer
                  ? ` · ${assessment.trainer.firstName} ${assessment.trainer.lastName}`
                  : ""}
              </summary>
              <p className="section-copy">
                {assessment.weight != null ? `Peso: ${assessment.weight} kg. ` : ""}
                {assessment.height != null ? `Altura: ${assessment.height} cm. ` : ""}
                {assessment.bodyFat != null ? `Grasa: ${assessment.bodyFat}%. ` : ""}
                {assessment.muscleMass != null
                  ? `Masa muscular: ${assessment.muscleMass} kg. `
                  : ""}
              </p>
              {assessment.observations ? (
                <p className="section-copy">{assessment.observations}</p>
              ) : null}
            </details>
          ))
        )}
      </section>

      <details className="quick-form">
        <summary>Nueva evaluacion</summary>
        <form className="form-grid" onSubmit={(event) => void create(event)}>
          <Input label="Titulo (ej: Evaluacion trimestral)" name="title" />
          <Input label="Peso (kg)" name="weight" type="number" step="0.1" />
          <Input label="Altura (cm)" name="height" type="number" step="0.1" />
          <Input label="Grasa corporal (%)" name="bodyFat" type="number" step="0.1" />
          <Input label="Masa muscular (kg)" name="muscleMass" type="number" step="0.1" />
          <Input label="Observaciones" name="observations" />
          <div className="form-actions">
            <button type="submit">Guardar evaluacion</button>
          </div>
        </form>
      </details>
    </>
  );
}

// ─── Objetivos y comentarios ─────────────────────────────────────────────────

function GoalsTab({
  organizationId,
  studentId
}: {
  organizationId: string;
  studentId: string;
}): React.ReactElement {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    void apiClient
      .get<{ data: Goal[] }>(
        `/training/goals?organizationId=${organizationId}&studentId=${studentId}`
      )
      .then((result) => setGoals(result.data));
    void apiClient
      .get<{ data: Comment[] }>(
        `/training/comments?organizationId=${organizationId}&studentId=${studentId}`
      )
      .then((result) => setComments(result.data));
  }, [organizationId, studentId, refresh]);

  async function createGoal(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await apiClient.post("/training/goals", {
      organizationId,
      studentId,
      type: getFormString(form, "type"),
      title: getFormString(form, "title"),
      target: getFormString(form, "target") || undefined
    });
    event.currentTarget.reset();
    setRefresh((value) => value + 1);
  }

  async function sendComment(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await apiClient.post("/training/comments", {
      organizationId,
      studentId,
      authorType: "TRAINER",
      message: getFormString(form, "message")
    });
    event.currentTarget.reset();
    setRefresh((value) => value + 1);
  }

  return (
    <>
      <section className="table-panel">
        <h2>Objetivos</h2>
        {goals.length > 0 ? (
          <Table columns={["Objetivo", "Tipo", "Meta", "Estado"]}>
            {goals.map((goal) => (
              <tr key={goal.id}>
                <td>{goal.title}</td>
                <td>{goal.type}</td>
                <td>{goal.target ?? "-"}</td>
                <td>
                  <Badge>{goal.status}</Badge>
                </td>
              </tr>
            ))}
          </Table>
        ) : (
          <p className="section-copy">Sin objetivos definidos.</p>
        )}
        <details className="quick-form">
          <summary>Nuevo objetivo</summary>
          <form className="form-grid" onSubmit={(event) => void createGoal(event)}>
            <Input label="Titulo" name="title" required />
            <Select
              label="Tipo"
              name="type"
              defaultValue="MUSCLE_GAIN"
              options={[
                { label: "Ganancia muscular", value: "MUSCLE_GAIN" },
                { label: "Perdida de peso", value: "WEIGHT_LOSS" },
                { label: "Preparacion deportiva", value: "SPORTS_PREPARATION" },
                { label: "Rehabilitacion", value: "REHABILITATION" },
                { label: "Rendimiento", value: "PERFORMANCE" },
                { label: "Personalizado", value: "CUSTOM" }
              ]}
            />
            <Input label="Meta (ej: 80kg en sentadilla)" name="target" />
            <div className="form-actions">
              <button type="submit">Crear objetivo</button>
            </div>
          </form>
        </details>
      </section>

      <section className="table-panel">
        <h2>Comentarios con el alumno</h2>
        {comments.length > 0 ? (
          comments.map((comment) => (
            <p className="section-copy" key={comment.id}>
              <strong>{comment.authorType === "STUDENT" ? "Alumno" : "Entrenador"}</strong> ·{" "}
              {formatDate(comment.createdAt)}: {comment.message}
            </p>
          ))
        ) : (
          <p className="section-copy">Sin comentarios todavia.</p>
        )}
        <form className="form-grid" onSubmit={(event) => void sendComment(event)}>
          <Input label="Mensaje para el alumno" name="message" required />
          <div className="form-actions">
            <button type="submit">Enviar</button>
          </div>
        </form>
      </section>
    </>
  );
}
