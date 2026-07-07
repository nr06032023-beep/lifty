import {
  Body,
  Controller,
  Delete,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  UseGuards
} from "@nestjs/common";

import { OrganizationGuard } from "../core/auth/organization.guard.js";
import { SuperAdminGuard } from "../core/auth/super-admin.guard.js";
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

  @Patch("exercises/:id")
  @UseGuards(SuperAdminGuard)
  updateExercise(@Param("id") id: string, @Body() input: UpdateExerciseDto) {
    return this.training.updateExercise(id, input);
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

  @Get("routine-templates")
  listRoutineTemplates() {
    return this.training.listRoutineTemplates();
  }

  @Post("routines/from-template")
  cloneRoutineFromTemplate(@Body() input: CloneRoutineFromTemplateDto) {
    return this.training.cloneRoutineFromTemplate(input);
  }

  @Post("routine-versions/:id/exercises")
  addRoutineExercise(@Param("id") id: string, @Body() input: AddRoutineExerciseDto) {
    return this.training.addRoutineExercise(id, input);
  }

  @Get("routine-versions/:id")
  getRoutineVersion(@Param("id") id: string) {
    return this.training.getRoutineVersion(id);
  }

  @Patch("routine-exercises/:id")
  updateRoutineExercise(@Param("id") id: string, @Body() input: UpdateRoutineExerciseDto) {
    return this.training.updateRoutineExercise(id, input);
  }

  @Delete("routine-exercises/:id")
  removeRoutineExercise(@Param("id") id: string) {
    return this.training.removeRoutineExercise(id);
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
    @Query("studentId") studentId: string,
    @Query("periodDays") periodDays?: string,
    @Query("rangeStart") rangeStart?: string,
    @Query("rangeEnd") rangeEnd?: string
  ) {
    return this.training.getProgress(organizationId, studentId, periodDays, rangeStart, rangeEnd);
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
