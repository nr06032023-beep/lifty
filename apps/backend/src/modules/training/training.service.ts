import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import type { Prisma } from "@prisma/client";

import { AuditService } from "../core/audit/audit.service.js";
import { PrismaService } from "../prisma/prisma.service.js";
import type {
  AddRoutineExerciseDto,
  AddWorkoutSetDto,
  AssignRoutineDto,
  BodyMetricDto,
  CreateExerciseDto,
  CreateRoutineDto,
  CreateWorkoutDto,
  FitnessGoalDto,
  ProgressPhotoDto,
  TrainingCommentDto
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

  async createRoutine(input: CreateRoutineDto) {
    const routine = await this.prisma.routine.create({
      data: {
        organizationId: input.organizationId,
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
    return this.prisma.routineExercise.create({
      data: {
        routineVersionId,
        exerciseId: input.exerciseId,
        order: input.order,
        blockType: input.blockType ?? null,
        sets: input.sets ?? null,
        reps: input.reps ?? null,
        timeSeconds: input.timeSeconds ?? null,
        suggestedWeight: input.suggestedWeight ?? null,
        restSeconds: input.restSeconds ?? null,
        tempo: input.tempo ?? null,
        notes: input.notes ?? null
      }
    });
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

  async listAssignments(
    organizationId: string,
    studentId?: string,
    page?: string,
    limit?: string
  ) {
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

  async listWorkouts(
    organizationId: string,
    studentId?: string,
    page?: string,
    limit?: string
  ) {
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

  async getProgress(organizationId: string, studentId: string) {
    const [workouts, metrics, photos, sets] = await Promise.all([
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
      })
    ]);
    const volume = sets.reduce((sum, set) => sum + (set.weight ?? 0) * (set.reps ?? 0), 0);
    return {
      completedWorkouts: workouts,
      metrics,
      photos,
      totalVolume: volume,
      setsLogged: sets.length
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

  async listGoals(
    organizationId: string,
    studentId?: string,
    page?: string,
    limit?: string
  ) {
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

  async listComments(
    organizationId: string,
    studentId?: string,
    page?: string,
    limit?: string
  ) {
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
