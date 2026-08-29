import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useStudentAuth } from "../../features/student/StudentAuthProvider";
import { studentApiClient } from "../../shared/http/http-client";
import type { Assignment, PagedResult, RoutineVersionDetail } from "./training-types";
import { unwrapPaged } from "./training-types";

const DAYS = ["Lunes", "Martes", "Miercoles", "Jueves", "Viernes", "Sabado", "Domingo"];
export function StudentPlanPage(): React.ReactElement {
  const { student } = useStudentAuth();
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [version, setVersion] = useState<RoutineVersionDetail | null>(null);
  const [planned, setPlanned] = useState(new Set([0, 2, 4]));
  useEffect(() => {
    if (!student) return;
    void studentApiClient
      .get<PagedResult<Assignment> | Assignment[]>(
        `/training/assignments?organizationId=${student.organizationId}&studentId=${student.id}&limit=1`
      )
      .then(async (result) => {
        const current = unwrapPaged(result).at(0) ?? null;
        setAssignment(current);
        setVersion(
          current
            ? await studentApiClient.get<RoutineVersionDetail>(
                `/training/routine-versions/${current.routineVersionId}`
              )
            : null
        );
      })
      .catch(() => undefined);
  }, [student]);
  const toggle = (day: number): void =>
    setPlanned((current) => {
      const next = new Set(current);
      if (next.has(day)) next.delete(day);
      else next.add(day);
      return next;
    });
  return (
    <section className="student-portal-page og-plan">
      <header className="og-page-header">
        <div>
          <h1>Plan</h1>
          <p>Tu rutina semanal</p>
        </div>
        <button className="icon-button" type="button">
          <span className="material-symbols-outlined">ios_share</span>
        </button>
      </header>
      <h4 className="og-section-label">Calendario semanal</h4>
      <div className="og-list week-schedule-list">
        {DAYS.map((day, index) => (
          <button key={day} type="button" onClick={() => toggle(index)}>
            <strong>{day}</strong>
            {planned.has(index) && assignment ? (
              <span className="og-tag">
                <span className="material-symbols-outlined">fitness_center</span>
                {assignment.routine.name}
              </span>
            ) : (
              <span className="og-tag rest">Descanso</span>
            )}
            <span className="material-symbols-outlined">chevron_right</span>
          </button>
        ))}
      </div>
      <div className="og-section-heading">
        <h4 className="og-section-label">Rutinas</h4>
        <button type="button">
          <span className="material-symbols-outlined">add</span>Nueva
        </button>
      </div>
      {assignment ? (
        <div className="og-list routines-list">
          <Link to="/student/today">
            <span className="list-icon material-symbols-outlined">fitness_center</span>
            <span>
              <strong>{assignment.routine.name}</strong>
              <small>{version?.exercises.length ?? 0} ejercicios</small>
            </span>
            <span className="material-symbols-outlined">chevron_right</span>
          </Link>
        </div>
      ) : (
        <div className="og-card empty-plan">
          <span className="material-symbols-outlined">assignment</span>
          <p>Todavia no hay rutinas.</p>
          <small>Crea una o pedi a tu entrenador que te asigne un plan.</small>
          <button type="button">Cargar plan inicial</button>
        </div>
      )}
    </section>
  );
}
