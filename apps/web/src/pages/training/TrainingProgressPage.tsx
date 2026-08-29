import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

import { useStudentAuth } from "../../features/student/StudentAuthProvider";
import { Link } from "react-router-dom";
import { Card } from "../../shared/components/Card";
import { Input } from "../../shared/components/Input";
import { Select } from "../../shared/components/Select";
import { getFormString } from "../../shared/forms/form-data";
import { studentApiClient } from "../../shared/http/http-client";

type BodyMetric = {
  id: string;
  bodyWeight?: number | null;
  measurements?: string | null;
  recordedAt: string;
};

type PeriodSummary = {
  start: string;
  end: string;
  workouts: number;
  totalVolume: number;
  setsLogged: number;
  totalMinutes: number;
  avgWeight: number;
  maxWeight: number;
};

type PeriodComparison = {
  current: PeriodSummary;
  previous: PeriodSummary;
};

type Progress = {
  completedWorkouts: number;
  totalVolume: number;
  setsLogged: number;
  metrics: BodyMetric[];
  periodComparison?: PeriodComparison;
  personalRecords?: Array<{
    exerciseId: string;
    exerciseName: string;
    bestWeight: number;
    bestVolume: number;
    estimated1RM: number;
  }>;
  muscleBalance?: Array<{ muscle: string; volume: number; intensity: number }>;
  activity?: Array<{ date: string; minutes: number }>;
};

type Trend = { direction: "up" | "down" | "flat"; label: string };

const PERIOD_PRESETS = [
  { label: "Ultimos 7 dias", value: "7" },
  { label: "Ultimos 14 dias", value: "14" },
  { label: "Ultimos 30 dias", value: "30" },
  { label: "Ultimos 90 dias", value: "90" },
  { label: "Rango personalizado", value: "custom" }
];

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function daysAgoIso(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().slice(0, 10);
}

function formatRange(start: string, end: string): string {
  const startLabel = new Date(start).toLocaleDateString("es-AR", {
    day: "numeric",
    month: "short"
  });
  const endLabel = new Date(end).toLocaleDateString("es-AR", { day: "numeric", month: "short" });
  return `${startLabel} - ${endLabel}`;
}

/** Compara conteos (entrenamientos, series) en terminos absolutos: "+2 vs. periodo anterior". */
function describeCountTrend(current: number, previous: number, noun: string): Trend {
  const diff = current - previous;
  if (diff === 0) {
    return { direction: "flat", label: "Igual que el periodo anterior" };
  }
  const direction = diff > 0 ? "up" : "down";
  const amount = Math.abs(diff);
  const nounLabel = amount === 1 ? noun : `${noun}s`;
  return {
    direction,
    label: `${diff > 0 ? "+" : "-"}${amount} ${nounLabel} vs. periodo anterior`
  };
}

/** Compara magnitudes (peso, minutos, volumen) en terminos porcentuales cuando es posible. */
function describeMagnitudeTrend(current: number, previous: number): Trend {
  const diff = current - previous;
  if (Math.round(diff) === 0) {
    return { direction: "flat", label: "Igual que el periodo anterior" };
  }
  const direction = diff > 0 ? "up" : "down";
  if (previous <= 0) {
    return { direction, label: "Sin datos en el periodo anterior" };
  }
  const pct = Math.round((diff / previous) * 100);
  return {
    direction,
    label: `${pct > 0 ? "+" : ""}${pct}% vs. periodo anterior`
  };
}

function TrendBadge({ trend }: { trend: Trend }): React.ReactElement {
  const icon =
    trend.direction === "up"
      ? "trending_up"
      : trend.direction === "down"
        ? "trending_down"
        : "trending_flat";
  return (
    <span className={`trend-line trend-${trend.direction}`}>
      <span className="material-symbols-outlined">{icon}</span>
      {trend.label}
    </span>
  );
}

export function TrainingProgressPage(): React.ReactElement {
  const { student } = useStudentAuth();
  const [progress, setProgress] = useState<Progress | null>(null);
  const [preset, setPreset] = useState("7");
  const [customStart, setCustomStart] = useState(daysAgoIso(7));
  const [customEnd, setCustomEnd] = useState(todayIso());

  const isCustom = preset === "custom";

  const query = useMemo(() => {
    if (isCustom) {
      if (!customStart || !customEnd) return null;
      return `rangeStart=${customStart}&rangeEnd=${customEnd}`;
    }
    return `periodDays=${preset}`;
  }, [isCustom, preset, customStart, customEnd]);

  useEffect(() => {
    if (!student || !query) return;

    void studentApiClient
      .get<Progress>(
        `/training/progress?organizationId=${student.organizationId}&studentId=${student.id}&${query}`
      )
      .then(setProgress)
      .catch(() => setProgress(null));
  }, [student, query]);

  async function addMetric(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!student || !query) return;

    const form = new FormData(event.currentTarget);
    const bodyWeight = getFormString(form, "bodyWeight");

    await studentApiClient.post("/training/body-metrics", {
      organizationId: student.organizationId,
      studentId: student.id,
      bodyWeight: bodyWeight ? Number(bodyWeight) : undefined,
      measurements: getFormString(form, "measurements")
    });

    const updated = await studentApiClient.get<Progress>(
      `/training/progress?organizationId=${student.organizationId}&studentId=${student.id}&${query}`
    );
    setProgress(updated);
    event.currentTarget.reset();
  }

  return (
    <section className="student-portal-page">
      <header className="og-page-header">
        <div>
          <h1>Estadisticas</h1>
          <p>Progreso e historial</p>
        </div>
        <Link className="icon-button" to="/student/history">
          <span className="material-symbols-outlined">history</span>
        </Link>
      </header>

      <section className="student-stats-grid">
        <div className="glass-panel muscle-panel">
          <div className="panel-header">
            <h2>Musculos entrenados</h2>
            <span className="chip active">Balance</span>
          </div>
          <div className="muscle-bars">
            {(progress?.muscleBalance ?? []).slice(0, 8).map((entry) => (
              <div className="muscle-bar" key={entry.muscle}>
                <div>
                  <strong>{entry.muscle}</strong>
                  <span>{entry.volume.toLocaleString("es-AR")} kg</span>
                </div>
                <span className="muscle-bar__track">
                  <span style={{ width: `${entry.intensity}%` }} />
                </span>
              </div>
            ))}
            {!progress?.muscleBalance?.length ? (
              <p className="muted">Completa entrenamientos para ver tu mapa muscular.</p>
            ) : null}
          </div>
        </div>
        <div className="glass-panel">
          <div className="panel-header">
            <h2>Records personales</h2>
            <span className="material-symbols-outlined pr-trophy">trophy</span>
          </div>
          <ul className="pr-list">
            {(progress?.personalRecords ?? []).slice(0, 6).map((record) => (
              <li key={record.exerciseId}>
                <div>
                  <strong>{record.exerciseName}</strong>
                  <span>Mejor peso {record.bestWeight} kg</span>
                </div>
                <b>
                  {record.estimated1RM || "—"}
                  <small> e1RM</small>
                </b>
              </li>
            ))}
          </ul>
          {!progress?.personalRecords?.length ? (
            <p className="muted">Tus PR aparecen aca automaticamente.</p>
          ) : null}
        </div>
      </section>

      <div className="metric-grid">
        <Card>
          <span>Entrenamientos completados</span>
          <strong>{progress?.completedWorkouts ?? 0}</strong>
        </Card>
        <Card>
          <span>Volumen total</span>
          <strong>{progress?.totalVolume ?? 0}</strong>
        </Card>
        <Card>
          <span>Series registradas</span>
          <strong>{progress?.setsLogged ?? 0}</strong>
        </Card>
      </div>

      <section className="og-card activity-card">
        <h2>Actividad · ultimos 12 meses</h2>
        <div className="activity-heatmap">
          {Array.from({ length: 105 }, (_, index) => {
            const date = new Date();
            date.setDate(date.getDate() - (104 - index));
            const iso = date.toISOString().slice(0, 10);
            const minutes =
              progress?.activity
                ?.filter((row) => row.date === iso)
                .reduce((sum, row) => sum + row.minutes, 0) ?? 0;
            return (
              <i
                className={
                  minutes > 60 ? "level-3" : minutes > 30 ? "level-2" : minutes > 0 ? "level-1" : ""
                }
                key={iso}
                title={`${iso}: ${minutes} min`}
              />
            );
          })}
        </div>
      </section>

      <section className="glass-panel">
        <div className="panel-header">
          <h2>Comparar periodo</h2>
          <span className="chip active">Elegi que comparar</span>
        </div>
        <div className="form-grid">
          <Select
            label="Periodo"
            value={preset}
            onChange={(event) => setPreset(event.target.value)}
            options={PERIOD_PRESETS}
          />
          {isCustom ? (
            <>
              <Input
                label="Desde"
                type="date"
                value={customStart}
                max={customEnd}
                onChange={(event) => setCustomStart(event.target.value)}
              />
              <Input
                label="Hasta"
                type="date"
                value={customEnd}
                min={customStart}
                max={todayIso()}
                onChange={(event) => setCustomEnd(event.target.value)}
              />
            </>
          ) : null}
        </div>

        {progress?.periodComparison ? (
          <>
            <p className="muted">
              {formatRange(
                progress.periodComparison.current.start,
                progress.periodComparison.current.end
              )}{" "}
              vs.{" "}
              {formatRange(
                progress.periodComparison.previous.start,
                progress.periodComparison.previous.end
              )}
            </p>
            <div className="metric-grid">
              <Card>
                <span>Entrenamientos</span>
                <strong>{progress.periodComparison.current.workouts}</strong>
                <TrendBadge
                  trend={describeCountTrend(
                    progress.periodComparison.current.workouts,
                    progress.periodComparison.previous.workouts,
                    "entrenamiento"
                  )}
                />
              </Card>
              <Card>
                <span>Minutos entrenados</span>
                <strong>{progress.periodComparison.current.totalMinutes}</strong>
                <TrendBadge
                  trend={describeMagnitudeTrend(
                    progress.periodComparison.current.totalMinutes,
                    progress.periodComparison.previous.totalMinutes
                  )}
                />
              </Card>
              <Card>
                <span>Peso promedio por serie</span>
                <strong>{progress.periodComparison.current.avgWeight} kg</strong>
                <TrendBadge
                  trend={describeMagnitudeTrend(
                    progress.periodComparison.current.avgWeight,
                    progress.periodComparison.previous.avgWeight
                  )}
                />
              </Card>
              <Card>
                <span>Volumen levantado</span>
                <strong>{progress.periodComparison.current.totalVolume} kg</strong>
                <TrendBadge
                  trend={describeMagnitudeTrend(
                    progress.periodComparison.current.totalVolume,
                    progress.periodComparison.previous.totalVolume
                  )}
                />
              </Card>
            </div>
          </>
        ) : (
          <p className="muted">Elegi un rango de fechas valido para ver la comparativa.</p>
        )}
      </section>

      <section className="glass-panel">
        <div className="panel-header">
          <h2>Peso y medidas</h2>
          <span className="chip active">{progress?.metrics.length ?? 0} registros</span>
        </div>
        {progress?.metrics.length ? (
          <ul className="timeline compact">
            {progress.metrics.slice(0, 6).map((metric) => (
              <li key={metric.id}>
                <strong>{metric.bodyWeight ? `${metric.bodyWeight} kg` : "Sin peso"}</strong>
                <span className="muted">
                  {metric.measurements ?? "Sin medidas"} -{" "}
                  {new Date(metric.recordedAt).toLocaleDateString()}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted">Todavia no cargaste peso ni medidas.</p>
        )}
      </section>

      <details className="quick-form" open>
        <summary>Cargar peso y medidas</summary>
        <form className="form-grid" onSubmit={(event) => void addMetric(event)}>
          <Input label="Peso corporal (kg)" name="bodyWeight" type="number" />
          <Input label="Medidas / notas" name="measurements" />
          <div className="form-actions">
            <button type="submit">Guardar progreso</button>
          </div>
        </form>
      </details>
    </section>
  );
}
