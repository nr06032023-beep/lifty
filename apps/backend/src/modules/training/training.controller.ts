import { Body, Controller, Get, Inject, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";

import { OrganizationGuard } from "../core/auth/organization.guard.js";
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
import { TrainingService } from "./training.service.js";

@UseGuards(OrganizationGuard)
@Controller("training")
export class TrainingController {
  constructor(@Inject(TrainingService) private readonly training: TrainingService) {}

  @Post("exercises")
  createExercise(@Body() input: CreateExerciseDto) {
    return this.training.createExercise(input);
  }

  @Get("exercises")
  listExercises(
    @Query("organizationId") organizationId?: string,
    @Query("page") page?: string,
    @Query("limit") limit?: string
  ) {
    return this.training.listExercises(organizationId, page, limit);
  }

  @Patch("exercises/:id/archive")
  archiveExercise(@Param("id") id: string) {
    return this.training.archiveExercise(id);
  }

  @Post("routines")
  createRoutine(@Body() input: CreateRoutineDto) {
    return this.training.createRoutine(input);
  }

  @Get("routines")
  listRoutines(
    @Query("organizationId") organizationId: string,
    @Query("page") page?: string,
    @Query("limit") limit?: string
  ) {
    return this.training.listRoutines(organizationId, page, limit);
  }

  @Post("routine-versions/:id/exercises")
  addRoutineExercise(@Param("id") id: string, @Body() input: AddRoutineExerciseDto) {
    return this.training.addRoutineExercise(id, input);
  }

  @Get("routine-versions/:id")
  getRoutineVersion(@Param("id") id: string) {
    return this.training.getRoutineVersion(id);
  }

  @Post("assignments")
  assignRoutine(@Body() input: AssignRoutineDto) {
    return this.training.assignRoutine(input);
  }

  @Get("assignments")
  listAssignments(
    @Query("organizationId") organizationId: string,
    @Query("studentId") studentId?: string,
    @Query("page") page?: string,
    @Query("limit") limit?: string
  ) {
    return this.training.listAssignments(organizationId, studentId, page, limit);
  }

  @Post("workouts")
  createWorkout(@Body() input: CreateWorkoutDto) {
    return this.training.createWorkout(input);
  }

  @Get("workouts")
  listWorkouts(
    @Query("organizationId") organizationId: string,
    @Query("studentId") studentId?: string,
    @Query("page") page?: string,
    @Query("limit") limit?: string
  ) {
    return this.training.listWorkouts(organizationId, studentId, page, limit);
  }

  @Post("workouts/:id/sets")
  addWorkoutSet(@Param("id") id: string, @Body() input: AddWorkoutSetDto) {
    return this.training.addWorkoutSet(id, input);
  }

  @Patch("workouts/:id/complete")
  completeWorkout(@Param("id") id: string) {
    return this.training.completeWorkout(id);
  }

  @Post("body-metrics")
  addBodyMetric(@Body() input: BodyMetricDto) {
    return this.training.addBodyMetric(input);
  }

  @Post("progress-photos")
  addProgressPhoto(@Body() input: ProgressPhotoDto) {
    return this.training.addProgressPhoto(input);
  }

  @Get("progress")
  getProgress(
    @Query("organizationId") organizationId: string,
    @Query("studentId") studentId: string
  ) {
    return this.training.getProgress(organizationId, studentId);
  }

  @Post("goals")
  createGoal(@Body() input: FitnessGoalDto) {
    return this.training.createGoal(input);
  }

  @Get("goals")
  listGoals(
    @Query("organizationId") organizationId: string,
    @Query("studentId") studentId?: string,
    @Query("page") page?: string,
    @Query("limit") limit?: string
  ) {
    return this.training.listGoals(organizationId, studentId, page, limit);
  }

  @Post("comments")
  createComment(@Body() input: TrainingCommentDto) {
    return this.training.createComment(input);
  }

  @Get("comments")
  listComments(
    @Query("organizationId") organizationId: string,
    @Query("studentId") studentId?: string,
    @Query("page") page?: string,
    @Query("limit") limit?: string
  ) {
    return this.training.listComments(organizationId, studentId, page, limit);
  }

  @Get("trainer-panel")
  trainerPanel(
    @Query("organizationId") organizationId: string,
    @Query("trainerId") trainerId?: string
  ) {
    return this.training.trainerPanel(organizationId, trainerId);
  }
}
