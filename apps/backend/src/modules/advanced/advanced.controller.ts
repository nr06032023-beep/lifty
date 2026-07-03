import { Body, Controller, Get, Inject, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";

import { OrganizationGuard } from "../core/auth/organization.guard.js";
import type {
  AiRequestDto,
  AutomationRuleDto,
  BookingDto,
  ManagedFileDto,
  NotificationPreferenceDto,
  NutritionAssignmentDto,
  NutritionPlanDto,
  PhysicalAssessmentDto,
  PublicApiKeyDto,
  SaasSubscriptionDto,
  ScheduleEventDto,
  TechnicalEventDto,
  WebhookDto
} from "./dto/advanced.dto.js";
import { AdvancedService } from "./advanced.service.js";

@UseGuards(OrganizationGuard)
@Controller("advanced")
export class AdvancedController {
  constructor(@Inject(AdvancedService) private readonly advanced: AdvancedService) {}

  @Post("schedule-events") createScheduleEvent(@Body() input: ScheduleEventDto) {
    return this.advanced.createScheduleEvent(input);
  }
  @Get("schedule-events") listScheduleEvents(
    @Query("organizationId") organizationId: string,
    @Query("view") view?: string
  ) {
    return this.advanced.listScheduleEvents(organizationId, view);
  }
  @Post("bookings") createBooking(@Body() input: BookingDto) {
    return this.advanced.createBooking(input);
  }
  @Patch("bookings/:id/status") updateBookingStatus(
    @Param("id") id: string,
    @Body("status") status: string
  ) {
    return this.advanced.updateBookingStatus(id, status);
  }
  @Post("assessments") createAssessment(@Body() input: PhysicalAssessmentDto) {
    return this.advanced.createAssessment(input);
  }
  @Get("assessments") listAssessments(
    @Query("organizationId") organizationId: string,
    @Query("studentId") studentId?: string
  ) {
    return this.advanced.listAssessments(organizationId, studentId);
  }
  @Post("nutrition-plans") createNutritionPlan(@Body() input: NutritionPlanDto) {
    return this.advanced.createNutritionPlan(input);
  }
  @Get("nutrition-plans") listNutritionPlans(@Query("organizationId") organizationId: string) {
    return this.advanced.listNutritionPlans(organizationId);
  }
  @Post("nutrition-assignments") assignNutrition(@Body() input: NutritionAssignmentDto) {
    return this.advanced.assignNutrition(input);
  }
  @Post("files") createFile(@Body() input: ManagedFileDto) {
    return this.advanced.createFile(input);
  }
  @Get("files") listFiles(
    @Query("organizationId") organizationId: string,
    @Query("studentId") studentId?: string
  ) {
    return this.advanced.listFiles(organizationId, studentId);
  }
  @Post("notification-preferences") upsertNotificationPreference(
    @Body() input: NotificationPreferenceDto
  ) {
    return this.advanced.upsertNotificationPreference(input);
  }
  @Get("notification-preferences") listNotificationPreferences(
    @Query("organizationId") organizationId: string
  ) {
    return this.advanced.listNotificationPreferences(organizationId);
  }
  @Get("reports") advancedReports(@Query("organizationId") organizationId: string) {
    return this.advanced.advancedReports(organizationId);
  }
  @Post("ai") createAiRequest(@Body() input: AiRequestDto) {
    return this.advanced.createAiRequest(input);
  }
  @Get("ai") listAiRequests(@Query("organizationId") organizationId: string) {
    return this.advanced.listAiRequests(organizationId);
  }
  @Post("automations") createAutomation(@Body() input: AutomationRuleDto) {
    return this.advanced.createAutomation(input);
  }
  @Get("automations") listAutomations(@Query("organizationId") organizationId: string) {
    return this.advanced.listAutomations(organizationId);
  }
  @Post("api-keys") createApiKey(@Body() input: PublicApiKeyDto) {
    return this.advanced.createApiKey(input);
  }
  @Post("webhooks") createWebhook(@Body() input: WebhookDto) {
    return this.advanced.createWebhook(input);
  }
  @Get("integrations") listIntegrations(@Query("organizationId") organizationId: string) {
    return this.advanced.listIntegrations(organizationId);
  }
  @Post("saas/subscriptions") upsertSubscription(@Body() input: SaasSubscriptionDto) {
    return this.advanced.upsertSubscription(input);
  }
  @Get("saas/admin") saasAdmin() {
    return this.advanced.saasAdmin();
  }
  @Post("operation/events") createTechnicalEvent(@Body() input: TechnicalEventDto) {
    return this.advanced.createTechnicalEvent(input);
  }
  @Get("operation") operationSummary(@Query("organizationId") organizationId?: string) {
    return this.advanced.operationSummary(organizationId);
  }
}
