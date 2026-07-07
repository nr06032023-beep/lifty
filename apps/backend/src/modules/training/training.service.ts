import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import type { Prisma } from "@prisma/client";

import { AuditService } from "../core/audit/audit.service.js";
import { PrismaService } from "../prisma/prisma.service.js";
import type {
  AddRoutineExerciseDto,
  AddWorkoutSetDto,
  AssignRoutineDto,
  BodyMetricDto,
  CloneRoutineFromTemplateDto,
  CreateExerciseDto,
  CreateRoutineDto,
  CreateWorkoutDto,
  FitnessGoalDto,
  ProgressPhotoDto,
  TrainingCommentDto,
  UpdateExerciseDto,
  UpdateRoutineExerciseDto
} from "./dto/training.dto.js";
import { ExerciseScopeDto } from "./dto/training.dto.js";

type PagedResult<T> = {
  data: T[];
  total: number;
  page: number;
  limit: number;
};

function parsePage(
  page?: string,
  limit?: string
): { skip: number; take: number; page: number; limit: number } {
  const p = Math.max(1, parseInt(page ?? "1", 10) || 1);
  const l = Math.min(200, Math.max(1, parseInt(limit ?? "50", 10) || 50));
  return { skip: (p - 1) * l, take: l, page: p, limit: l };
}

// ─── Comparativa de progreso por periodo (elegido por el alumno) ───────────

type SessionWithSets = Prisma.WorkoutSessionGetPayload<{ include: { sets: true } }>;

type PeriodSummary = {
  workouts: number;
  totalVolume: number;
  setsLogged: number;
  totalMinutes: number;
  avgWeight: number;
  maxWeight: number;
};

type PeriodRange = { start: Date; end: Date };

type ResolvedPeriod = {
  current: PeriodRange;
  previous: PeriodRange;
};

function startOfDay(date: Date): Date {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

function endOfDay(date: Date): Date {
  const result = new Date(date);
  result.setHours(23, 59, 59, 999);
  return result;
}

/**
 * Resuelve el periodo actual y el periodo anterior (misma duracion, inmediatamente
 * antes) a partir de lo que pida el alumno:
 * - Rango personalizado (rangeStart/rangeEnd): se usa tal cual.
 * - Cantidad de dias (periodDays, ej. 7/14/30/90): los ultimos N dias hasta ahora.
 * - Por defecto: ultimos 7 dias, para mantener compatibilidad con clientes viejos.
 */
function resolvePeriod(
  periodDays?: string,
  rangeStart?: string,
  rangeEnd?: string
): ResolvedPeriod {
  const now = new Date();
  let currentStart: Date;
  let currentEnd: Date;

  const parsedStart = rangeStart ? new Date(rangeStart) : null;
  const parsedEnd = rangeEnd ? new Date(rangeEnd) : null;

  if (
    parsedStart &&
    !Number.isNaN(parsedStart.getTime()) &&
    parsedEnd &&
    !Number.isNaN(parsedEnd.getTime())
  ) {
    currentStart = startOfDay(parsedStart);
    currentEnd = endOfDay(parsedEnd);
  } else {
    const days = Math.min(365, Math.max(1, parseInt(periodDays ?? "7", 10) || 7));
    currentEnd = now;
    currentStart = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  }

  // Nunca comparar con datos "futuros" si el alumno eligio un rango raro.
  if (currentEnd < currentStart) {
    [currentStart, currentEnd] = [currentEnd, currentStart];
  }

  const durationMs = currentEnd.getTime() - currentStart.getTime();
  const previousEnd = currentStart;
  const previousStart = new Date(currentStart.getTime() - durationMs);

  return {
    current: { start: currentStart, end: currentEnd },
    previous: { start: previousStart, end: previousEnd }
  };
}

/** Resume entrenamientos completados dentro de [start, end). */
function summarizePeriod(sessions: SessionWithSets[], range: PeriodRange): PeriodSummary {
  const inRange = sessions.filter(
    (session) => session.startedAt >= range.start && session.startedAt <= range.end
  );

  const allSets = inRange.flatMap((session) => session.sets);
  const weightedSets = allSets.filter((set) => set.weight != null && set.weight > 0);

  const totalVolume = allSets.reduce((sum, set) => sum + (set.weight ?? 0) * (set.reps ?? 0), 0);
  const totalMinutes = inRange.reduce((sum, session) => {
    if (!session.completedAt) return sum;
    const minutes = (session.completedAt.getTime() - session.startedAt.getTime()) / 60000;
    return sum + Math.max(0, minutes);
  }, 0);
  const avgWeight = weightedSets.length
    ? weightedSets.reduce((sum, set) => sum + (set.weight ?? 0), 0) / weightedSets.length
    : 0;
  const maxWeight = weightedSets.reduce((max, set) => Math.max(max, set.weight ?? 0), 0);

  return {
    workouts: inRange.length,
    totalVolume: Math.round(totalVolume),
    setsLogged: allSets.length,
    totalMinutes: Math.round(totalMinutes),
    avgWeight: Math.round(avgWeight * 10) / 10,
    maxWeight
  };
}

@Injectable()
export class TrainingService {
  constructor(
    @Inject(PrismaService)
    private readonly prisma: PrismaService,
    @Inject(AuditService)
    private readonly audit: AuditService
  ) {}

  async createExercise(input: CreateExerciseDto) {
    const exercise = await this.prisma.exercise.create({
      data: {
        organizationId:
          input.scope === ExerciseScopeDto.ORGANIZATION ? (input.organizationId ?? null) : null,
        scope: input.scope,
        name: input.name,
        muscleGroup: input.muscleGroup,
        secondaryMuscles: input.secondaryMuscles ?? null,
        category: input.category,
        tags: input.tags ?? null,
        description: input.description ?? null,
        tips: input.tips ?? null,
        commonMistakes: input.commonMistakes ?? null,
        equipment: input.equipment ?? null,
        difficulty: input.difficulty ?? "BEGINNER",
        imageUrl: input.imageUrl ?? null,
        videoUrl: input.videoUrl ?? null
      }
    });
    await this.audit.record({
      organizationId: exercise.organizationId,
      action: "exercise.created",
      entityType: "Exercise",
      entityId: exercise.id
    });
    return exercise;
  }

  async listExercises(
    organizationId?: string,
    page?: string,
    limit?: string
  ): Promise<PagedResult<Prisma.ExerciseGetPayload<Record<string, never>>>> {
    const { skip, take, page: p, limit: l } = parsePage(page, limit);
    const exerciseScope: Prisma.ExerciseWhereInput[] = [{ scope: "GLOBAL" }];
    if (organizationId) exerciseScope.push({ organizationId });
    const where: Prisma.ExerciseWhereInput = { status: "ACTIVE", OR: exerciseScope };

    const [data, total] = await Promise.all([
      this.prisma.exercise.findMany({ where, orderBy: { name: "asc" }, skip, take }),
      this.prisma.exercise.count({ where })
    ]);
    return { data, total, page: p, limit: l };
  }

  async archiveExercise(id: string) {
    return this.prisma.exercise.update({
      where: { id },
      data: { status: "ARCHIVED", archivedAt: new Date() }
    });
  }

  async updateExercise(id: string, input: UpdateExerciseDto) {
    const data: Prisma.ExerciseUpdateInput = {};

    if (input.name !== undefined) data.name = input.name;
    if (input.muscleGroup !== undefined) data.muscleGroup = input.muscleGroup;
    if (input.secondaryMuscles !== undefined) data.secondaryMuscles = input.secondaryMuscles;
    if (input.category !== undefined) data.category = input.category;
    if (input.tags !== undefined) data.tags = input.tags;
    if (input.description !== undefined) data.description = input.description;
    if (input.tips !== undefined) data.tips = input.tips;
    if (input.commonMistakes !== undefined) data.commonMistakes = input.commonMistakes;
    if (input.equipment !== undefined) data.equipment = input.equipment;
    if (input.difficulty !== undefined) data.difficulty = input.difficulty;
    if (input.imageUrl !== undefined) data.imageUrl = input.imageUrl;
    if (input.videoUrl !== undefined) data.videoUrl = input.videoUrl;

    const exercise = await this.prisma.exercise.update({
      where: { id },
      data
    });
    await this.audit.record({
      organizationId: exercise.organizationId,
      action: "exercise.updated",
      entityType: "Exercise",
      entityId: exercise.id
    });
    return exercise;
  }

  async createRoutine(input: CreateRoutineDto) {
    const routine = await this.prisma.routine.create({
      data: {
        organizationId: input.organizationId ?? null,
        isTemplate: input.isTemplate ?? false,
        trainerId: input.trainerId ?? null,
        name: input.name,
        description: input.description ?? null,
        versions: { create: { version: 1, notes: "Initial version." } }
      },
      include: { versions: true }
    });
    await this.audit.record({
      organizationId: routine.organizationId,
      action: "routine.created",
      entityType: "Routine",
      entityId: routine.id
    });
    return routine;
  }

  async listRoutineTemplates(): Promise<
    Array<
      Prisma.RoutineGetPayload<{
        include: { versions: { include: { exercises: { include: { exercise: true } } } } };
      }>
    >
  > {
    return this.prisma.routine.findMany({
      where: { isTemplate: true, archivedAt: null },
      include: {
        versions: {
          orderBy: { version: "desc" },
          take: 1,
          include: { exercises: { include: { exercise: true }, orderBy: { order: "asc" } } }
        }
      },
      orderBy: { name: "asc" }
    });
  }

  async cloneRoutineFromTemplate(input: CloneRoutineFromTemplateDto) {
    const template = await this.prisma.routine.findFirst({
      where: { id: input.templateId, isTemplate: true },
      include: {
        versions: {
          orderBy: { version: "desc" },
          take: 1,
          include: { exercises: { orderBy: { order: "asc" } } }
        }
      }
    });
    const templateVersion = template?.versions.at(0);
    if (!template || !templateVersion) throw new NotFoundException("Template was not found.");

    const routine = await this.prisma.routine.create({
      data: {
        organizationId: input.organizationId,
        isTemplate: false,
        trainerId: input.trainerId ?? null,
        name: template.name,
        description: template.description,
        versions: {
          create: {
            version: 1,
            notes: `Basada en la plantilla "${template.name}".`,
            exercises: {
              create: templateVersion.exercises.map((item) => ({
                exerciseId: item.exerciseId,
                order: item.order,
                blockType: item.blockType,
                sets: item.sets,
                reps: item.reps,
                timeSeconds: item.timeSeconds,
                suggestedWeight: item.suggestedWeight,
                restSeconds: item.restSeconds,
                tempo: item.tempo,
                notes: item.notes
              }))
            }
          }
        }
      },
      include: { versions: { include: { exercises: { include: { exercise: true } } } } }
    });

    await this.audit.record({
      organizationId: routine.organizationId,
      action: "routine.created_from_template",
      entityType: "Routine",
      entityId: routine.id
    });

    return routine;
  }

  async listRoutines(
    organizationId: string,
    page?: string,
    limit?: string
  ): Promise<PagedResult<Prisma.RoutineGetPayload<{ include: { versions: true } }>>> {
    const { skip, take, page: p, limit: l } = parsePage(page, limit);
    const where: Prisma.RoutineWhereInput = { organizationId, archivedAt: null };
    const [data, total] = await Promise.all([
      this.prisma.routine.findMany({
        where,
        include: { versions: true },
        orderBy: { createdAt: "desc" },
        skip,
        take
      }),
      this.prisma.routine.count({ where })
    ]);
    return { data, total, page: p, limit: l };
  }

  async addRoutineExercise(routineVersionId: string, input: AddRoutineExerciseDto) {
    const order = input.order ?? (await this.nextRoutineExerciseOrder(routineVersionId));

    return this.prisma.routineExercise.create({
      data: {
        routineVersionId,
        exerciseId: input.exerciseId,
        order,
        blockType: input.blockType ?? null,
        sets: input.sets ?? null,
        reps: input.reps ?? null,
        timeSeconds: input.timeSeconds ?? null,
        suggestedWeight: input.suggestedWeight ?? null,
        restSeconds: input.restSeconds ?? null,
        tempo: input.tempo ?? null,
        notes: input.notes ?? null
      },
      include: { exercise: true }
    });
  }

  private async nextRoutineExerciseOrder(routineVersionId: string): Promise<number> {
    const last = await this.prisma.routineExercise.findFirst({
      where: { routineVersionId },
      orderBy: { order: "desc" },
      select: { order: true }
    });
    return (last?.order ?? 0) + 1;
  }

  async updateRoutineExercise(id: string, input: UpdateRoutineExerciseDto) {
    const existing = await this.prisma.routineExercise.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException("Routine exercise was not found.");

    const data: Prisma.RoutineExerciseUpdateInput = {};

    if (input.order !== undefined) data.order = input.order;
    if (input.blockType !== undefined) data.blockType = input.blockType;
    if (input.sets !== undefined) data.sets = input.sets;
    if (input.reps !== undefined) data.reps = input.reps;
    if (input.timeSeconds !== undefined) data.timeSeconds = input.timeSeconds;
    if (input.suggestedWeight !== undefined) data.suggestedWeight = input.suggestedWeight;
    if (input.restSeconds !== undefined) data.restSeconds = input.restSeconds;
    if (input.tempo !== undefined) data.tempo = input.tempo;
    if (input.notes !== undefined) data.notes = input.notes;

    return this.prisma.routineExercise.update({
      where: { id },
      data,
      include: { exercise: true }
    });
  }

  async removeRoutineExercise(id: string): Promise<{ success: true }> {
    const existing = await this.prisma.routineExercise.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException("Routine exercise was not found.");

    await this.prisma.routineExercise.delete({ where: { id } });
    return { success: true };
  }

  async getRoutineVersion(id: string) {
    const version = await this.prisma.routineVersion.findUnique({
      where: { id },
      include: { exercises: { include: { exercise: true }, orderBy: { order: "asc" } } }
    });
    if (!version) throw new NotFoundException("Routine version was not found.");
    return version;
  }

  async assignRoutine(input: AssignRoutineDto) {
    const routine = await this.prisma.routine.findUnique({
      where: { id: input.routineId },
      include: { versions: { orderBy: { version: "desc" }, take: 1 } }
    });
    const version = routine?.versions.at(0);
    if (!routine || !version) throw new NotFoundException("Routine was not found.");
    return this.prisma.routineAssignment.create({
      data: {
        organizationId: input.organizationId,
        routineId: routine.id,
        routineVersionId: version.id,
        studentId: input.studentId,
        startsAt: new Date(input.startsAt),
        endsAt: input.endsAt ? new Date(input.endsAt) : null
      }
    });
  }

  async listAssignments(organizationId: string, studentId?: string, page?: string, limit?: string) {
    const { skip, take, page: p, limit: l } = parsePage(page, limit);
    const where: Prisma.RoutineAssignmentWhereInput = { organizationId };
    if (studentId) where.studentId = studentId;
    const [data, total] = await Promise.all([
      this.prisma.routineAssignment.findMany({
        where,
        include: { routine: true, routineVersion: true, student: true },
        orderBy: { createdAt: "desc" },
        skip,
        take
      }),
      this.prisma.routineAssignment.count({ where })
    ]);
    return { data, total, page: p, limit: l };
  }

  async createWorkout(input: CreateWorkoutDto) {
    return this.prisma.workoutSession.create({
      data: {
        organizationId: input.organizationId,
        studentId: input.studentId,
        routineAssignmentId: input.routineAssignmentId ?? null,
        routineVersionId: input.routineVersionId ?? null,
        notes: input.notes ?? null
      }
    });
  }

  async addWorkoutSet(workoutSessionId: string, input: AddWorkoutSetDto) {
    return this.prisma.workoutSet.create({
      data: {
        workoutSessionId,
        exerciseId: input.exerciseId,
        setNumber: input.setNumber,
        reps: input.reps ?? null,
        weight: input.weight ?? null,
        timeSeconds: input.timeSeconds ?? null,
        distanceMeters: input.distanceMeters ?? null,
        rpe: input.rpe ?? null,
        notes: input.notes ?? null
      }
    });
  }

  async completeWorkout(id: string) {
    return this.prisma.workoutSession.update({
      where: { id },
      data: { status: "COMPLETED", completedAt: new Date() }
    });
  }

  async listWorkouts(organizationId: string, studentId?: string, page?: string, limit?: string) {
    const { skip, take, page: p, limit: l } = parsePage(page, limit);
    const where: Prisma.WorkoutSessionWhereInput = { organizationId };
    if (studentId) where.studentId = studentId;
    const [data, total] = await Promise.all([
      this.prisma.workoutSession.findMany({
        where,
        include: { sets: { include: { exercise: true } }, student: true },
        orderBy: { startedAt: "desc" },
        skip,
        take
      }),
      this.prisma.workoutSession.count({ where })
    ]);
    return { data, total, page: p, limit: l };
  }

  async addBodyMetric(input: BodyMetricDto) {
    return this.prisma.bodyMetric.create({
      data: {
        organizationId: input.organizationId,
        studentId: input.studentId,
        bodyWeight: input.bodyWeight ?? null,
        measurements: input.measurements ?? null
      }
    });
  }

  async addProgressPhoto(input: ProgressPhotoDto) {
    return this.prisma.progressPhoto.create({
      data: {
        organizationId: input.organizationId,
        studentId: input.studentId,
        photoUrl: input.photoUrl,
        notes: input.notes ?? null
      }
    });
  }

  async getProgress(
    organizationId: string,
    studentId: string,
    periodDays?: string,
    rangeStart?: string,
    rangeEnd?: string
  ) {
    const period = resolvePeriod(periodDays, rangeStart, rangeEnd);

    const [workouts, metrics, photos, sets, periodSessions] = await Promise.all([
      this.prisma.workoutSession.count({
        where: { organizationId, studentId, status: "COMPLETED" }
      }),
      this.prisma.bodyMetric.findMany({
        where: { organizationId, studentId },
        orderBy: { recordedAt: "desc" }
      }),
      this.prisma.progressPhoto.findMany({
        where: { organizationId, studentId },
        orderBy: { takenAt: "desc" }
      }),
      this.prisma.workoutSet.findMany({
        where: { workoutSession: { organizationId, studentId } },
        include: { exercise: true }
      }),
      this.prisma.workoutSession.findMany({
        where: {
          organizationId,
          studentId,
          status: "COMPLETED",
          startedAt: { gte: period.previous.start }
        },
        include: { sets: true }
      })
    ]);
    const volume = sets.reduce((sum, set) => sum + (set.weight ?? 0) * (set.reps ?? 0), 0);

    return {
      completedWorkouts: workouts,
      metrics,
      photos,
      totalVolume: volume,
      setsLogged: sets.length,
      periodComparison: {
        current: {
          start: period.current.start,
          end: period.current.end,
          ...summarizePeriod(periodSessions, period.current)
        },
        previous: {
          start: period.previous.start,
          end: period.previous.end,
          ...summarizePeriod(periodSessions, period.previous)
        }
      }
    };
  }

  async createGoal(input: FitnessGoalDto) {
    return this.prisma.fitnessGoal.create({
      data: {
        organizationId: input.organizationId,
        studentId: input.studentId,
        trainerId: input.trainerId ?? null,
        type: input.type,
        title: input.title,
        target: input.target ?? null
      }
    });
  }

  async listGoals(organizationId: string, studentId?: string, page?: string, limit?: string) {
    const { skip, take, page: p, limit: l } = parsePage(page, limit);
    const where: Prisma.FitnessGoalWhereInput = { organizationId };
    if (studentId) where.studentId = studentId;
    const [data, total] = await Promise.all([
      this.prisma.fitnessGoal.findMany({
        where,
        include: { student: true, trainer: true },
        orderBy: { createdAt: "desc" },
        skip,
        take
      }),
      this.prisma.fitnessGoal.count({ where })
    ]);
    return { data, total, page: p, limit: l };
  }

  async createComment(input: TrainingCommentDto) {
    return this.prisma.trainingComment.create({
      data: {
        organizationId: input.organizationId,
        studentId: input.studentId,
        trainerId: input.trainerId ?? null,
        workoutSessionId: input.workoutSessionId ?? null,
        routineId: input.routineId ?? null,
        authorType: input.authorType,
        message: input.message
      }
    });
  }

  async listComments(organizationId: string, studentId?: string, page?: string, limit?: string) {
    const { skip, take, page: p, limit: l } = parsePage(page, limit);
    const where: Prisma.TrainingCommentWhereInput = { organizationId };
    if (studentId) where.studentId = studentId;
    const [data, total] = await Promise.all([
      this.prisma.trainingComment.findMany({ where, orderBy: { createdAt: "desc" }, skip, take }),
      this.prisma.trainingComment.count({ where })
    ]);
    return { data, total, page: p, limit: l };
  }

  async trainerPanel(organizationId: string, trainerId?: string) {
    const [students, trainedToday, inactiveStudents, goals] = await Promise.all([
      this.prisma.student.findMany({ where: { organizationId, deletedAt: null }, take: 20 }),
      this.prisma.workoutSession.count({
        where: { organizationId, startedAt: { gte: new Date(new Date().toDateString()) } }
      }),
      this.prisma.student.count({
        where: {
          organizationId,
          workoutSessions: {
            none: { startedAt: { gte: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) } }
          }
        }
      }),
      this.prisma.fitnessGoal.findMany({
        where: trainerId ? { organizationId, trainerId } : { organizationId },
        take: 10,
        orderBy: { createdAt: "desc" }
      })
    ]);
    return { students, trainedToday, inactiveStudents, goals };
  }
}
