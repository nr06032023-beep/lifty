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
  Req,
  UseGuards
} from "@nestjs/common";

import type { AuthenticatedRequest } from "../core/auth/authenticated-request.js";
import { OrganizationGuard } from "../core/auth/organization.guard.js";
import { SuperAdminGuard } from "../core/auth/super-admin.guard.js";
import type {
  AddRoutineExerciseDto,
  AddWorkoutSetDto,
  AssessmentDto,
  AssignRoutineDto,
  BodyMetricDto,
  CloneRoutineFromTemplateDto,
  CreateExerciseDto,
  CreateRoutineDto,
  CreateWorkoutDto,
  FitnessGoalDto,
  PersonalizeRoutineDto,
  ProgressPhotoDto,
  TrainingCommentDto,
  UpdateAssignmentStatusDto,
  UpdateExerciseDto,
  UpdateRoutineExerciseDto
} from "./dto/training.dto.js";
import { TrainingService } from "./training.service.js";

@UseGuards(OrganizationGuard)
@Controller("training")
export class TrainingController {
  constructor(@Inject(TrainingService) private readonly training: TrainingService) {}

  @Post("exercises")
  createExercise(@Body() input: CreateExerciseDto, @Req() req: AuthenticatedRequest) {
    return this.training.createExercise(input, req.user);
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
  archiveExercise(@Param("id") id: string, @Req() req: AuthenticatedRequest) {
    return this.training.archiveExercise(id, req.user);
  }

  @Patch("exercises/:id")
  @UseGuards(SuperAdminGuard)
  updateExercise(@Param("id") id: string, @Body() input: UpdateExerciseDto) {
    return this.training.updateExercise(id, input);
  }

  @Post("routines")
  createRoutine(@Body() input: CreateRoutineDto, @Req() req: AuthenticatedRequest) {
    return this.training.createRoutine(input, req.user);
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
  cloneRoutineFromTemplate(
    @Body() input: CloneRoutineFromTemplateDto,
    @Req() req: AuthenticatedRequest
  ) {
    return this.training.cloneRoutineFromTemplate(input, req.user);
  }

  @Post("routines/:id/personalize")
  personalizeRoutine(
    @Param("id") id: string,
    @Body() input: PersonalizeRoutineDto,
    @Req() req: AuthenticatedRequest
  ) {
    return this.training.personalizeRoutine(id, input, req.user);
  }

  @Get("student-routines")
  studentRoutines(
    @Query("organizationId") organizationId: string,
    @Req() req: AuthenticatedRequest
  ) {
    return this.training.studentRoutines(organizationId, req.user);
  }

  @Post("routine-versions/:id/exercises")
  addRoutineExercise(
    @Param("id") id: string,
    @Body() input: AddRoutineExerciseDto,
    @Req() req: AuthenticatedRequest
  ) {
    return this.training.addRoutineExercise(id, input, req.user);
  }

  @Get("routine-versions/:id")
  getRoutineVersion(@Param("id") id: string, @Req() req: AuthenticatedRequest) {
    return this.training.getRoutineVersion(id, req.user);
  }

  @Patch("routine-exercises/:id")
  updateRoutineExercise(
    @Param("id") id: string,
    @Body() input: UpdateRoutineExerciseDto,
    @Req() req: AuthenticatedRequest
  ) {
    return this.training.updateRoutineExercise(id, input, req.user);
  }

  @Delete("routine-exercises/:id")
  removeRoutineExercise(@Param("id") id: string, @Req() req: AuthenticatedRequest) {
    return this.training.removeRoutineExercise(id, req.user);
  }

  @Post("assignments")
  assignRoutine(@Body() input: AssignRoutineDto, @Req() req: AuthenticatedRequest) {
    return this.training.assignRoutine(input, req.user);
  }

  @Patch("assignments/:id")
  updateAssignmentStatus(
    @Param("id") id: string,
    @Body() input: UpdateAssignmentStatusDto,
    @Req() req: AuthenticatedRequest
  ) {
    return this.training.updateAssignmentStatus(id, input, req.user);
  }

  @Get("assignments")
  listAssignments(
    @Req() req: AuthenticatedRequest,
    @Query("organizationId") organizationId: string,
    @Query("studentId") studentId?: string,
    @Query("page") page?: string,
    @Query("limit") limit?: string
  ) {
    return this.training.listAssignments(organizationId, studentId, page, limit, req.user);
  }

  @Post("workouts")
  createWorkout(@Body() input: CreateWorkoutDto, @Req() req: AuthenticatedRequest) {
    return this.training.createWorkout(input, req.user);
  }

  @Get("workouts")
  listWorkouts(
    @Req() req: AuthenticatedRequest,
    @Query("organizationId") organizationId: string,
    @Query("studentId") studentId?: string,
    @Query("page") page?: string,
    @Query("limit") limit?: string
  ) {
    return this.training.listWorkouts(organizationId, studentId, page, limit, req.user);
  }

  @Post("workouts/:id/sets")
  addWorkoutSet(
    @Param("id") id: string,
    @Body() input: AddWorkoutSetDto,
    @Req() req: AuthenticatedRequest
  ) {
    return this.training.addWorkoutSet(id, input, req.user);
  }

  @Patch("workouts/:id/complete")
  completeWorkout(@Param("id") id: string, @Req() req: AuthenticatedRequest) {
    return this.training.completeWorkout(id, req.user);
  }

  @Post("body-metrics")
  addBodyMetric(@Body() input: BodyMetricDto, @Req() req: AuthenticatedRequest) {
    return this.training.addBodyMetric(input, req.user);
  }

  @Post("progress-photos")
  addProgressPhoto(@Body() input: ProgressPhotoDto, @Req() req: AuthenticatedRequest) {
    return this.training.addProgressPhoto(input, req.user);
  }

  @Get("progress")
  getProgress(
    @Req() req: AuthenticatedRequest,
    @Query("organizationId") organizationId: string,
    @Query("studentId") studentId: string,
    @Query("periodDays") periodDays?: string,
    @Query("rangeStart") rangeStart?: string,
    @Query("rangeEnd") rangeEnd?: string
  ) {
    return this.training.getProgress(
      organizationId,
      studentId,
      periodDays,
      rangeStart,
      rangeEnd,
      req.user
    );
  }

  @Post("assessments")
  createAssessment(@Body() input: AssessmentDto, @Req() req: AuthenticatedRequest) {
    return this.training.createAssessment(input, req.user);
  }

  @Get("assessments")
  listAssessments(
    @Req() req: AuthenticatedRequest,
    @Query("organizationId") organizationId: string,
    @Query("studentId") studentId?: string,
    @Query("page") page?: string,
    @Query("limit") limit?: string
  ) {
    return this.training.listAssessments(organizationId, studentId, page, limit, req.user);
  }

  @Post("goals")
  createGoal(@Body() input: FitnessGoalDto, @Req() req: AuthenticatedRequest) {
    return this.training.createGoal(input, req.user);
  }

  @Get("goals")
  listGoals(
    @Req() req: AuthenticatedRequest,
    @Query("organizationId") organizationId: string,
    @Query("studentId") studentId?: string,
    @Query("page") page?: string,
    @Query("limit") limit?: string
  ) {
    return this.training.listGoals(organizationId, studentId, page, limit, req.user);
  }

  @Post("comments")
  createComment(@Body() input: TrainingCommentDto, @Req() req: AuthenticatedRequest) {
    return this.training.createComment(input, req.user);
  }

  @Get("comments")
  listComments(
    @Req() req: AuthenticatedRequest,
    @Query("organizationId") organizationId: string,
    @Query("studentId") studentId?: string,
    @Query("page") page?: string,
    @Query("limit") limit?: string
  ) {
    return this.training.listComments(organizationId, studentId, page, limit, req.user);
  }

  @Get("trainer-panel")
  trainerPanel(
    @Req() req: AuthenticatedRequest,
    @Query("organizationId") organizationId: string,
    @Query("trainerId") trainerId?: string
  ) {
    return this.training.trainerPanel(organizationId, trainerId, req.user);
  }
}
