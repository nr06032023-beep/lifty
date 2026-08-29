export type ProgressionMode = "NONE" | "LINEAR" | "DOUBLE" | "GREYSKULL";
export type PreviousSet = { reps?: number | null; weight?: number | null; isWarmup?: boolean };

export function nextTrainingLoad(
  mode: string | null | undefined,
  previous: PreviousSet[],
  prescribedReps: string | null | undefined,
  configText?: string | null
): { weight: number; reason: string } {
  const workSets = previous.filter((set) => !set.isWarmup && (set.weight ?? 0) > 0);
  const lastWeight = Math.max(0, ...workSets.map((set) => set.weight ?? 0));
  if (!workSets.length || !mode || mode === "NONE")
    return { weight: lastWeight, reason: lastWeight ? "Ultimo peso usado" : "Sin historial" };
  let config: { increment?: number; minReps?: number; maxReps?: number } = {};
  try {
    const parsed: unknown = JSON.parse(configText ?? "{}");
    if (parsed && typeof parsed === "object") {
      const candidate = parsed as Record<string, unknown>;
      config = {
        ...(typeof candidate.increment === "number" ? { increment: candidate.increment } : {}),
        ...(typeof candidate.minReps === "number" ? { minReps: candidate.minReps } : {}),
        ...(typeof candidate.maxReps === "number" ? { maxReps: candidate.maxReps } : {})
      };
    }
  } catch {
    config = {};
  }
  const increment = config.increment ?? 2.5;
  const range = prescribedReps?.match(/(\d+)\D+(\d+)/);
  const target = config.maxReps ?? Number(range?.[2] ?? prescribedReps?.match(/\d+/)?.[0] ?? 8);
  const successful = workSets.every((set) => (set.reps ?? 0) >= target);
  if (mode === "DOUBLE")
    return successful
      ? { weight: lastWeight + increment, reason: `Completaste el tope de ${target} reps` }
      : { weight: lastWeight, reason: "Subi repeticiones antes de aumentar peso" };
  if (mode === "GREYSKULL") {
    const amrap = workSets.at(-1)?.reps ?? 0;
    return amrap >= target
      ? {
          weight: lastWeight + (amrap >= target + 5 ? increment * 2 : increment),
          reason:
            amrap >= target + 5 ? "AMRAP alto: incremento doble" : "Objetivo Greyskull completado"
        }
      : {
          weight: Math.round(lastWeight * 0.9 * 2) / 2,
          reason: "Objetivo fallado: descarga del 10%"
        };
  }
  return successful
    ? { weight: lastWeight + increment, reason: "Todas las series objetivo completadas" }
    : { weight: lastWeight, reason: "Mantene el peso hasta completar las reps" };
}
