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
import type {
  AddNutritionItemDto,
  AddNutritionMealDto,
  AssignNutritionPlanDto,
  CreateFoodDto,
  CreateNutritionPlanDto,
  LogMealDto,
  UpdateNutritionAssignmentDto,
  UpdateNutritionItemDto,
  UpdateNutritionMealDto,
  UpdateNutritionPlanDto
} from "./dto/nutrition.dto.js";
import { NutritionService } from "./nutrition.service.js";

@UseGuards(OrganizationGuard)
@Controller("training")
export class NutritionController {
  constructor(@Inject(NutritionService) private readonly nutrition: NutritionService) {}

  @Post("nutrition-plans")
  createPlan(@Body() input: CreateNutritionPlanDto, @Req() req: AuthenticatedRequest) {
    return this.nutrition.createPlan(input, req.user);
  }

  @Get("nutrition-plans")
  listPlans(
    @Req() req: AuthenticatedRequest,
    @Query("organizationId") organizationId: string,
    @Query("page") page?: string,
    @Query("limit") limit?: string
  ) {
    return this.nutrition.listPlans(organizationId, page, limit, req.user);
  }

  @Get("nutrition-plans/:id")
  getPlan(
    @Param("id") id: string,
    @Query("organizationId") organizationId: string,
    @Req() req: AuthenticatedRequest
  ) {
    return this.nutrition.getPlan(id, organizationId, req.user);
  }

  @Patch("nutrition-plans/:id")
  updatePlan(
    @Param("id") id: string,
    @Body() input: UpdateNutritionPlanDto,
    @Req() req: AuthenticatedRequest
  ) {
    return this.nutrition.updatePlan(id, input, req.user);
  }

  @Post("nutrition-versions/:id/meals")
  addMeal(
    @Param("id") id: string,
    @Body() input: AddNutritionMealDto,
    @Req() req: AuthenticatedRequest
  ) {
    return this.nutrition.addMeal(id, input, req.user);
  }

  @Patch("nutrition-meals/:id")
  updateMeal(
    @Param("id") id: string,
    @Body() input: UpdateNutritionMealDto,
    @Req() req: AuthenticatedRequest
  ) {
    return this.nutrition.updateMeal(id, input, req.user);
  }

  @Delete("nutrition-meals/:id")
  removeMeal(@Param("id") id: string, @Req() req: AuthenticatedRequest) {
    return this.nutrition.removeMeal(id, req.user);
  }

  @Post("nutrition-meals/:id/items")
  addItem(
    @Param("id") id: string,
    @Body() input: AddNutritionItemDto,
    @Req() req: AuthenticatedRequest
  ) {
    return this.nutrition.addItem(id, input, req.user);
  }

  @Patch("nutrition-items/:id")
  updateItem(
    @Param("id") id: string,
    @Body() input: UpdateNutritionItemDto,
    @Req() req: AuthenticatedRequest
  ) {
    return this.nutrition.updateItem(id, input, req.user);
  }

  @Delete("nutrition-items/:id")
  removeItem(@Param("id") id: string, @Req() req: AuthenticatedRequest) {
    return this.nutrition.removeItem(id, req.user);
  }

  @Post("nutrition-assignments")
  assignPlan(@Body() input: AssignNutritionPlanDto, @Req() req: AuthenticatedRequest) {
    return this.nutrition.assignPlan(input, req.user);
  }

  @Patch("nutrition-assignments/:id")
  updateAssignment(
    @Param("id") id: string,
    @Body() input: UpdateNutritionAssignmentDto,
    @Req() req: AuthenticatedRequest
  ) {
    return this.nutrition.updateAssignment(id, input, req.user);
  }

  @Get("nutrition-assignments")
  listAssignments(
    @Req() req: AuthenticatedRequest,
    @Query("organizationId") organizationId: string,
    @Query("studentId") studentId?: string,
    @Query("status") status?: string
  ) {
    return this.nutrition.listAssignments(organizationId, studentId, status, req.user);
  }

  @Get("student-nutrition")
  studentNutrition(
    @Query("organizationId") organizationId: string,
    @Req() req: AuthenticatedRequest
  ) {
    return this.nutrition.studentNutrition(organizationId, req.user);
  }

  // ─── Diario de comidas ──────────────────────────────────────────────────

  @Get("foods")
  listFoods(
    @Query("organizationId") organizationId?: string,
    @Query("search") search?: string,
    @Query("limit") limit?: string
  ) {
    return this.nutrition.listFoods(organizationId, search, limit);
  }

  @Post("foods")
  createFood(@Body() input: CreateFoodDto, @Req() req: AuthenticatedRequest) {
    return this.nutrition.createFood(input, req.user);
  }

  @Post("nutrition-logs")
  logMeal(@Body() input: LogMealDto, @Req() req: AuthenticatedRequest) {
    return this.nutrition.logMeal(input, req.user);
  }

  @Get("nutrition-logs")
  listLogs(
    @Req() req: AuthenticatedRequest,
    @Query("organizationId") organizationId: string,
    @Query("studentId") studentId?: string,
    @Query("date") date?: string
  ) {
    return this.nutrition.listLogs(organizationId, studentId, date, req.user);
  }

  @Delete("nutrition-logs/:id")
  deleteLog(@Param("id") id: string, @Req() req: AuthenticatedRequest) {
    return this.nutrition.deleteLog(id, req.user);
  }

  @Get("nutrition-summary")
  nutritionSummary(
    @Req() req: AuthenticatedRequest,
    @Query("organizationId") organizationId: string,
    @Query("studentId") studentId: string,
    @Query("days") days?: string
  ) {
    return this.nutrition.nutritionSummary(organizationId, studentId, days, req.user);
  }
}
