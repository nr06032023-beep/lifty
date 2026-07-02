export type Exercise = {
  id: string;
  name: string;
  muscleGroup: string;
  category: string;
  difficulty: string;
  scope: string;
};
export type Routine = {
  id: string;
  name: string;
  description?: string | null;
  versions: Array<{ id: string; version: number }>;
};
export type Assignment = {
  id: string;
  routine: Routine;
  student: { firstName: string; lastName: string };
  startsAt: string;
  status: string;
};
export type Workout = {
  id: string;
  status: string;
  startedAt: string;
  sets: Array<{ id: string }>;
};
