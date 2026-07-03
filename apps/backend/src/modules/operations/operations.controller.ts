import { Body, Controller, Delete, Get, Inject, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";

import { OrganizationGuard } from "../core/auth/organization.guard.js";
import type {
  CreateAttendanceDto,
  CreateNotificationDto,
  CreateOperationalEventDto,
  CreatePlanDto,
  CreateStudentDto,
  CreateStudentMembershipDto,
  CreateTrainerDto,
  UpdatePlanDto,
  UpdateStudentDto,
  UpdateTrainerDto,
  UpsertBusinessSettingsDto
} from "./dto/operations.dto.js";
import { OperationsService } from "./operations.service.js";

@UseGuards(OrganizationGuard)
@Controller("operations")
export class OperationsController {
  constructor(@Inject(OperationsService) private readonly operations: OperationsService) {}

  @Post("students")
  createStudent(@Body() input: CreateStudentDto) {
    return this.operations.createStudent(input);
  }

  @Get("students")
  listStudents(
    @Query("organizationId") organizationId: string,
    @Query("search") search?: string,
    @Query("status") status?: string,
    @Query("page") page?: string,
    @Query("limit") limit?: string
  ) {
    return this.operations.listStudents(organizationId, search, status, page, limit);
  }

  @Get("students/:id")
  getStudent(@Param("id") id: string) {
    return this.operations.getStudent(id);
  }

  @Patch("students/:id")
  updateStudent(@Param("id") id: string, @Body() input: UpdateStudentDto) {
    return this.operations.updateStudent(id, input);
  }

  @Delete("students/:id")
  deleteStudent(@Param("id") id: string) {
    return this.operations.deleteStudent(id);
  }

  @Post("trainers")
  createTrainer(@Body() input: CreateTrainerDto) {
    return this.operations.createTrainer(input);
  }

  @Get("trainers")
  listTrainers(
    @Query("organizationId") organizationId: string,
    @Query("page") page?: string,
    @Query("limit") limit?: string
  ) {
    return this.operations.listTrainers(organizationId, page, limit);
  }

  @Get("trainers/:id")
  getTrainer(@Param("id") id: string) {
    return this.operations.getTrainer(id);
  }

  @Patch("trainers/:id")
  updateTrainer(@Param("id") id: string, @Body() input: UpdateTrainerDto) {
    return this.operations.updateTrainer(id, input);
  }

  @Post("plans")
  createPlan(@Body() input: CreatePlanDto) {
    return this.operations.createPlan(input);
  }

  @Get("plans")
  listPlans(
    @Query("organizationId") organizationId: string,
    @Query("page") page?: string,
    @Query("limit") limit?: string
  ) {
    return this.operations.listPlans(organizationId, page, limit);
  }

  @Get("plans/:id")
  getPlan(@Param("id") id: string) {
    return this.operations.getPlan(id);
  }

  @Patch("plans/:id")
  updatePlan(@Param("id") id: string, @Body() input: UpdatePlanDto) {
    return this.operations.updatePlan(id, input);
  }

  @Post("student-memberships")
  createStudentMembership(@Body() input: CreateStudentMembershipDto) {
    return this.operations.createStudentMembership(input);
  }

  @Get("student-memberships")
  listStudentMemberships(
    @Query("organizationId") organizationId: string,
    @Query("status") status?: string,
    @Query("page") page?: string,
    @Query("limit") limit?: string
  ) {
    return this.operations.listStudentMemberships(organizationId, status, page, limit);
  }

  @Post("attendances")
  createAttendance(@Body() input: CreateAttendanceDto) {
    return this.operations.createAttendance(input);
  }

  @Get("attendances")
  listAttendances(
    @Query("organizationId") organizationId: string,
    @Query("studentId") studentId?: string,
    @Query("date") date?: string,
    @Query("page") page?: string,
    @Query("limit") limit?: string
  ) {
    return this.operations.listAttendances(organizationId, studentId, date, page, limit);
  }

  @Post("events")
  createEvent(@Body() input: CreateOperationalEventDto) {
    return this.operations.createEvent(input);
  }

  @Get("events")
  listEvents(
    @Query("organizationId") organizationId: string,
    @Query("page") page?: string,
    @Query("limit") limit?: string
  ) {
    return this.operations.listEvents(organizationId, page, limit);
  }

  @Post("notifications")
  createNotification(@Body() input: CreateNotificationDto) {
    return this.operations.createNotification(input);
  }

  @Get("notifications")
  listNotifications(
    @Query("organizationId") organizationId: string,
    @Query("page") page?: string,
    @Query("limit") limit?: string
  ) {
    return this.operations.listNotifications(organizationId, page, limit);
  }

  @Post("business-settings")
  upsertBusinessSettings(@Body() input: UpsertBusinessSettingsDto) {
    return this.operations.upsertBusinessSettings(input);
  }

  @Get("business-settings")
  getBusinessSettings(@Query("organizationId") organizationId: string) {
    return this.operations.getBusinessSettings(organizationId);
  }

  @Get("reports")
  getReports(@Query("organizationId") organizationId: string) {
    return this.operations.getReports(organizationId);
  }
}
