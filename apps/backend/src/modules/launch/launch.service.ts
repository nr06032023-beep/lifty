import { Inject, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { PrismaService } from "../prisma/prisma.service.js";
import type {
  CommercialContactDto,
  HelpArticleDto,
  LaunchSubscriptionDto,
  OnboardingProgressDto,
  ProductionValidationDto,
  ReleaseNoteDto,
  SubscriptionPaymentDto
} from "./dto/launch.dto.js";

@Injectable()
export class LaunchService {
  constructor(
    @Inject(PrismaService)
    private readonly prisma: PrismaService,
    @Inject(ConfigService)
    private readonly config: ConfigService
  ) {}

  readiness() {
    const required = ["DATABASE_URL", "PORT"];
    const optional = ["CORS_ORIGIN", "REQUIRE_HTTPS", "PUBLIC_APP_URL", "BACKUP_POLICY_URL"];
    return {
      environment: this.config.get<string>("NODE_ENV") ?? "development",
      required: required.map((name) => ({
        name,
        configured: Boolean(this.config.get<string>(name))
      })),
      optional: optional.map((name) => ({
        name,
        configured: Boolean(this.config.get<string>(name))
      })),
      checks: [
        "production-build",
        "database-connectivity",
        "subscription-status",
        "onboarding-flow",
        "help-center",
        "monitoring-events",
        "backup-policy",
        "release-notes"
      ]
    };
  }

  upsertSubscription(input: LaunchSubscriptionDto) {
    return this.prisma.saasSubscription.upsert({
      where: { organizationId: input.organizationId },
      create: input,
      update: input
    });
  }

  listSubscriptions() {
    return this.prisma.saasSubscription.findMany({
      include: { organization: true, payments: true },
      orderBy: { updatedAt: "desc" }
    });
  }

  setSubscriptionStatus(organizationId: string, status: string) {
    return this.prisma.saasSubscription.update({
      where: { organizationId },
      data: {
        status,
        paymentStatus: status === "ACTIVE" ? "PAID" : "PENDING"
      }
    });
  }

  createPayment(input: SubscriptionPaymentDto) {
    return this.prisma.subscriptionPayment.create({
      data: {
        subscriptionId: input.subscriptionId,
        amountCents: input.amountCents,
        currency: input.currency,
        status: input.status,
        reference: input.reference ?? null,
        paidAt: input.paidAt ? new Date(input.paidAt) : null
      }
    });
  }

  upsertOnboarding(input: OnboardingProgressDto) {
    const data = {
      status: input.status ?? "IN_PROGRESS",
      welcomeCompleted: input.welcomeCompleted ?? false,
      adminCreated: input.adminCreated ?? false,
      gymConfigured: input.gymConfigured ?? false,
      trainersInvited: input.trainersInvited ?? false,
      employeesInvited: input.employeesInvited ?? false,
      recommendedSetupCompleted: input.recommendedSetupCompleted ?? false,
      notes: input.notes ?? null
    };
    return this.prisma.onboardingProgress.upsert({
      where: { organizationId: input.organizationId },
      create: { organizationId: input.organizationId, ...data },
      update: data
    });
  }

  onboarding(organizationId: string) {
    return this.prisma.onboardingProgress.findUnique({ where: { organizationId } });
  }

  createHelpArticle(input: HelpArticleDto) {
    return this.prisma.helpArticle.create({
      data: { ...input, published: input.published ?? true }
    });
  }

  helpCenter(role?: string) {
    return this.prisma.helpArticle.findMany({
      where: { published: true, ...(role ? { role } : {}) },
      orderBy: [{ role: "asc" }, { category: "asc" }, { title: "asc" }]
    });
  }

  createReleaseNote(input: ReleaseNoteDto) {
    return this.prisma.releaseNote.upsert({
      where: { version: input.version },
      create: { ...input, published: input.published ?? false },
      update: { title: input.title, notes: input.notes, published: input.published ?? false }
    });
  }

  releaseNotes() {
    return this.prisma.releaseNote.findMany({ orderBy: { createdAt: "desc" } });
  }

  upsertValidation(input: ProductionValidationDto) {
    return this.prisma.productionValidationItem.upsert({
      where: { area_name: { area: input.area, name: input.name } },
      create: { ...input, checkedAt: input.status === "PASSED" ? new Date() : null },
      update: { ...input, checkedAt: input.status === "PASSED" ? new Date() : null }
    });
  }

  validationChecklist() {
    return this.prisma.productionValidationItem.findMany({
      orderBy: [{ area: "asc" }, { severity: "asc" }, { name: "asc" }]
    });
  }

  createCommercialContact(input: CommercialContactDto) {
    return this.prisma.commercialContact.create({ data: input });
  }
}
