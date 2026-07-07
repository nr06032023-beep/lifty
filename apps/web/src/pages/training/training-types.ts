export type Exercise = {
  id: string;
  name: string;
  muscleGroup: string;
  secondaryMuscles?: string | null;
  category: string;
  difficulty: string;
  scope: string;
  equipment?: string | null;
  description?: string | null;
  tips?: string | null;
  commonMistakes?: string | null;
  imageUrl?: string | null;
  videoUrl?: string | null;
};
export type Routine = {
  id: string;
  name: string;
  description?: string | null;
  versions: Array<{ id: string; version: number }>;
};
export type RoutineTemplate = {
  id: string;
  name: string;
  description?: string | null;
  versions: Array<{
    id: string;
    version: number;
    exercises: Array<{ id: string; exercise: { id: string; name: string } }>;
  }>;
};
export type Assignment = {
  id: string;
  routineId: string;
  routineVersionId: string;
  routine: Routine;
  student: { firstName: string; lastName: string };
  startsAt: string;
  endsAt?: string | null;
  status: string;
};
export type Workout = {
  id: string;
  status: string;
  startedAt: string;
  sets: Array<{ id: string }>;
};
export type RoutineExerciseItem = {
  id: string;
  order: number;
  blockType?: string | null;
  sets?: number | null;
  reps?: string | null;
  timeSeconds?: number | null;
  suggestedWeight?: string | null;
  restSeconds?: number | null;
  tempo?: string | null;
  notes?: string | null;
  exercise: Exercise;
};
export type RoutineVersionDetail = {
  id: string;
  routineId: string;
  version: number;
  notes?: string | null;
  exercises: RoutineExerciseItem[];
};
export type FitnessGoal = {
  id: string;
  type: string;
  title: string;
  target?: string | null;
  status: string;
  createdAt: string;
};
export type TrainingComment = {
  id: string;
  authorType: string;
  message: string;
  createdAt: string;
  trainerId?: string | null;
};
export type PagedResult<T> = {
  data: T[];
  total: number;
  page: number;
  limit: number;
};

export function unwrapPaged<T>(response: T[] | PagedResult<T>): T[] {
  return Array.isArray(response) ? response : response.data;
}
