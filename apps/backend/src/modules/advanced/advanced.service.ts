import { Inject, Injectable } from "@nestjs/common";

import { createPlainToken, hashToken } from "../core/auth/auth-tokens.js";
import { PrismaService } from "../prisma/prisma.service.js";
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

@Injectable()
export class AdvancedService {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  createScheduleEvent(input: ScheduleEventDto) {
    return this.prisma.scheduleEvent.create({
      data: {
        organizationId: input.organizationId,
        trainerId: input.trainerId ?? null,
        branchId: input.branchId ?? null,
        type: input.type,
        title: input.title,
        capacity: input.capacity ?? null,
        startsAt: new Date(input.startsAt),
        endsAt: new Date(input.endsAt),
        notes: input.notes ?? null
      }
    });
  }

  listScheduleEvents(organizationId: string, view = "week") {
    void view;
    return this.prisma.scheduleEvent.findMany({
      where: { organizationId },
      include: { bookings: true },
      orderBy: { startsAt: "asc" }
    });
  }

  createBooking(input: BookingDto) {
    return this.prisma.booking.create({
      data: {
        organizationId: input.organizationId,
        scheduleEventId: input.scheduleEventId,
        studentId: input.studentId,
        status: input.status ?? "RESERVED"
      }
    });
  }

  updateBookingStatus(id: string, status: string) {
    return this.prisma.booking.update({
      where: { id },
      data: { status: status as never, cancelledAt: status === "CANCELLED" ? new Date() : null }
    });
  }

  createAssessment(input: PhysicalAssessmentDto) {
    const bmi = input.weight && input.height ? input.weight / (input.height / 100) ** 2 : null;
    return this.prisma.physicalAssessment.create({
      data: {
        organizationId: input.organizationId,
        studentId: input.studentId,
        weight: input.weight ?? null,
        height: input.height ?? null,
        bmi,
        bodyFat: input.bodyFat ?? null,
        muscleMass: input.muscleMass ?? null,
        circumferences: input.circumferences ?? null,
        skinfolds: input.skinfolds ?? null,
        observations: input.observations ?? null,
        photoUrl: input.photoUrl ?? null
      }
    });
  }

  listAssessments(organizationId: string, studentId?: string) {
    return this.prisma.physicalAssessment.findMany({
      where: studentId ? { organizationId, studentId } : { organizationId },
      orderBy: { assessedAt: "desc" }
    });
  }

  createNutritionPlan(input: NutritionPlanDto) {
    return this.prisma.nutritionPlan.create({
      data: {
        organizationId: input.organizationId,
        trainerId: input.trainerId ?? null,
        name: input.name,
        objective: input.objective ?? null,
        content: input.content
      }
    });
  }

  listNutritionPlans(organizationId: string) {
    return this.prisma.nutritionPlan.findMany({
      where: { organizationId },
      include: { assignments: true },
      orderBy: { createdAt: "desc" }
    });
  }

  assignNutrition(input: NutritionAssignmentDto) {
    return this.prisma.nutritionAssignment.create({
      data: {
        nutritionPlanId: input.nutritionPlanId,
        studentId: input.studentId,
        notes: input.notes ?? null
      }
    });
  }

  createFile(input: ManagedFileDto) {
    return this.prisma.managedFile.create({
      data: {
        organizationId: input.organizationId,
        studentId: input.studentId ?? null,
        name: input.name,
        fileType: input.fileType,
        url: input.url,
        visibility: input.visibility
      }
    });
  }

  listFiles(organizationId: string, studentId?: string) {
    return this.prisma.managedFile.findMany({
      where: studentId ? { organizationId, studentId } : { organizationId },
      orderBy: { createdAt: "desc" }
    });
  }

  upsertNotificationPreference(input: NotificationPreferenceDto) {
    return this.prisma.notificationPreference.upsert({
      where: {
        organizationId_channel: { organizationId: input.organizationId, channel: input.channel }
      },
      create: {
        organizationId: input.organizationId,
        channel: input.channel,
        enabled: input.enabled,
        settings: input.settings ?? null
      },
      update: { enabled: input.enabled, settings: input.settings ?? null }
    });
  }

  listNotificationPreferences(organizationId: string) {
    return this.prisma.notificationPreference.findMany({
      where: { organizationId },
      orderBy: { channel: "asc" }
    });
  }

  async advancedReports(organizationId: string) {
    const [students, bookings, renewals, attendances, trainers] = await Promise.all([
      this.prisma.student.count({ where: { organizationId, deletedAt: null } }),
      this.prisma.booking.count({ where: { organizationId } }),
      this.prisma.studentMembership.count({ where: { organizationId, status: "ACTIVE" } }),
      this.prisma.attendanceRecord.count({ where: { organizationId } }),
      this.prisma.trainer.count({ where: { organizationId, deletedAt: null, status: "ACTIVE" } })
    ]);
    return {
      students,
      bookings,
      renewals,
      attendances,
      trainers,
      exportPrepared: ["PDF", "EXCEL"]
    };
  }

  createAiRequest(input: AiRequestDto) {
    const suggestion = `Sugerencia revisable para ${input.task}: ${input.prompt}. Un profesional debe validar y ajustar antes de aplicar.`;
    return this.prisma.aiRequest.create({
      data: {
        organizationId: input.organizationId,
        studentId: input.studentId ?? null,
        trainerId: input.trainerId ?? null,
        task: input.task,
        prompt: input.prompt,
        suggestion
      }
    });
  }

  listAiRequests(organizationId: string) {
    return this.prisma.aiRequest.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" }
    });
  }

  createAutomation(input: AutomationRuleDto) {
    return this.prisma.automationRule.create({ data: input });
  }

  listAutomations(organizationId: string) {
    return this.prisma.automationRule.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" }
    });
  }

  async createApiKey(input: PublicApiKeyDto) {
    const token = createPlainToken();
    const key = await this.prisma.publicApiKey.create({
      data: {
        organizationId: input.organizationId,
        name: input.name,
        permissions: input.permissions ?? null,
        tokenHash: await hashToken(token)
      }
    });
    return { ...key, token };
  }

  createWebhook(input: WebhookDto) {
    return this.prisma.webhookEndpoint.create({
      data: { organizationId: input.organizationId, url: input.url, events: input.events }
    });
  }

  listIntegrations(organizationId: string) {
    return Promise.all([
      this.prisma.publicApiKey.findMany({
        where: { organizationId },
        orderBy: { createdAt: "desc" }
      }),
      this.prisma.webhookEndpoint.findMany({
        where: { organizationId },
        orderBy: { createdAt: "desc" }
      })
    ]).then(([apiKeys, webhooks]) => ({ apiKeys, webhooks }));
  }

  upsertSubscription(input: SaasSubscriptionDto) {
    return this.prisma.saasSubscription.upsert({
      where: { organizationId: input.organizationId },
      create: {
        organizationId: input.organizationId,
        planName: input.planName,
        status: input.status,
        paymentStatus: input.paymentStatus,
        supportNotes: input.supportNotes ?? null
      },
      update: {
        planName: input.planName,
        status: input.status,
        paymentStatus: input.paymentStatus,
        supportNotes: input.supportNotes ?? null
      }
    });
  }

  saasAdmin() {
    return Promise.all([
      this.prisma.organization.count(),
      this.prisma.saasSubscription.findMany({
        include: { organization: true },
        orderBy: { updatedAt: "desc" }
      }),
      this.prisma.auditLog.findMany({ take: 25, orderBy: { createdAt: "desc" } })
    ]).then(([clients, subscriptions, audit]) => ({ clients, subscriptions, audit }));
  }

  createTechnicalEvent(input: TechnicalEventDto) {
    return this.prisma.technicalEvent.create({
      data: {
        organizationId: input.organizationId ?? null,
        level: input.level,
        source: input.source,
        message: input.message,
        metadata: input.metadata ?? null
      }
    });
  }

  operationSummary(organizationId?: string) {
    return Promise.all([
      this.prisma.technicalEvent.findMany({
        where: organizationId ? { organizationId } : {},
        take: 50,
        orderBy: { createdAt: "desc" }
      }),
      this.prisma.auditLog.count({ where: organizationId ? { organizationId } : {} })
    ]).then(([events, auditCount]) => ({
      events,
      auditCount,
      scheduledTasksPrepared: true,
      monitoringPrepared: true
    }));
  }
}
