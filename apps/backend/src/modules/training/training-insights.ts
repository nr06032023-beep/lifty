export type PerformanceSet = {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: string;
  secondaryMuscles?: string | null;
  reps?: number | null;
  weight?: number | null;
};

export function estimatedOneRepMax(weight: number, reps: number): number | null {
  if (weight <= 0 || reps <= 0 || reps > 12) return null;
  return Math.round((reps === 1 ? weight : weight * (1 + reps / 30)) * 10) / 10;
}

export function buildPersonalRecords(sets: PerformanceSet[]) {
  const records = new Map<
    string,
    {
      exerciseId: string;
      exerciseName: string;
      bestWeight: number;
      bestVolume: number;
      estimated1RM: number;
    }
  >();
  for (const set of sets) {
    const weight = set.weight ?? 0;
    const reps = set.reps ?? 0;
    const current = records.get(set.exerciseId) ?? {
      exerciseId: set.exerciseId,
      exerciseName: set.exerciseName,
      bestWeight: 0,
      bestVolume: 0,
      estimated1RM: 0
    };
    current.bestWeight = Math.max(current.bestWeight, weight);
    current.bestVolume = Math.max(current.bestVolume, weight * reps);
    current.estimated1RM = Math.max(current.estimated1RM, estimatedOneRepMax(weight, reps) ?? 0);
    records.set(set.exerciseId, current);
  }
  return [...records.values()].sort((a, b) => b.estimated1RM - a.estimated1RM);
}

export function buildMuscleBalance(sets: PerformanceSet[]) {
  const totals = new Map<string, number>();
  const add = (muscle: string, score: number): void => {
    const key = muscle.trim();
    if (key) totals.set(key, (totals.get(key) ?? 0) + score);
  };
  for (const set of sets) {
    const score = Math.max(1, (set.weight ?? 0) * (set.reps ?? 1));
    add(set.muscleGroup, score);
    for (const secondary of (set.secondaryMuscles ?? "").split(",")) add(secondary, score * 0.5);
  }
  const max = Math.max(1, ...totals.values());
  return [...totals.entries()]
    .map(([muscle, volume]) => ({
      muscle,
      volume: Math.round(volume),
      intensity: Math.round((volume / max) * 100)
    }))
    .sort((a, b) => b.volume - a.volume);
}
