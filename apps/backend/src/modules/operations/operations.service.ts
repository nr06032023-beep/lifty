import { Inject, Injectable, NotFoundException } from "@nestjs/common";
import type { Prisma } from "@prisma/client";

import { AuditService } from "../core/audit/audit.service.js";
import { PrismaService } from "../prisma/prisma.service.js";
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

export type PagedResult<T> = {
  data: T[];
  total: number;
  page: number;
  limit: number;
};

/** Parsea y normaliza los params de paginación recibidos como strings desde la query. */
function parsePage(
  page?: string,
  limit?: string
): { skip: number; take: number; page: number; limit: number } {
  const p = Math.max(1, parseInt(page ?? "1", 10) || 1);
  const l = Math.min(200, Math.max(1, parseInt(limit ?? "50", 10) || 50));
  return { skip: (p - 1) * l, take: l, page: p, limit: l };
}

@Injectable()
export class OperationsService {
  constructor(
    @Inject(PrismaService)
    private readonly prisma: PrismaService,
    @Inject(AuditService)
    private readonly audit: AuditService
  ) {}

  async createStudent(input: CreateStudentDto) {
    const student = await this.prisma.student.create({
      data: this.studentData(input)
    });
    await this.audit.record({
      organizationId: student.organizationId,
      action: "student.created",
      entityType: "Student",
      entityId: student.id
    });
    await this.createNotification({
      organizationId: student.organizationId,
      title: "Nuevo alumno registrado",
      message: `${student.firstName} ${student.lastName} fue registrado.`,
      entityType: "Student",
      entityId: student.id
    });
    return student;
  }

  async listStudents(
    organizationId: string,
    search?: string,
    status?: string,
    page?: string,
    limit?: string
  ): Promise<PagedResult<Prisma.StudentGetPayload<Record<string, never>>>> {
    const { skip, take, page: p, limit: l } = parsePage(page, limit);
    const where: Prisma.StudentWhereInput = { organizationId, deletedAt: null };
    if (status) where.status = status as never;
    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: "insensitive" } },
        { lastName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } }
      ];
    }

    const [data, total] = await Promise.all([
      this.prisma.student.findMany({ where, orderBy: { createdAt: "desc" }, skip, take }),
      this.prisma.student.count({ where })
    ]);
    return { data, total, page: p, limit: l };
  }

  async getStudent(id: string) {
    const student = await this.prisma.student.findFirst({
      where: { id, deletedAt: null },
      include: {
        memberships: { include: { plan: true } },
        attendances: { orderBy: { occurredAt: "desc" }, take: 20 }
      }
    });
    if (!student) throw new NotFoundException("Student was not found.");
    return student;
  }

  async updateStudent(id: string, input: UpdateStudentDto) {
    await this.getStudent(id);
    const student = await this.prisma.student.update({
      where: { id },
      data: this.studentData(input)
    });
    await this.audit.record({
      organizationId: student.organizationId,
      action: "student.updated",
      entityType: "Student",
      entityId: student.id
    });
    if (student.status === "SUSPENDED") {
      await this.createNotification({
        organizationId: student.organizationId,
        title: "Alumno suspendido",
        message: `${student.firstName} ${student.lastName} fue suspendido.`,
        entityType: "Student",
        entityId: student.id
      });
    }
    return student;
  }

  async deleteStudent(id: string) {
    await this.getStudent(id);
    const student = await this.prisma.student.update({
      where: { id },
      data: { deletedAt: new Date(), status: "ARCHIVED" }
    });
    await this.audit.record({
      organizationId: student.organizationId,
      action: "student.deleted",
      entityType: "Student",
      entityId: student.id
    });
    return student;
  }

  async createTrainer(input: CreateTrainerDto) {
    const trainer = await this.prisma.trainer.create({ data: this.trainerData(input) });
    await this.audit.record({
      organizationId: trainer.organizationId,
      action: "trainer.created",
      entityType: "Trainer",
      entityId: trainer.id
    });
    return trainer;
  }

  async listTrainers(
    organizationId: string,
    page?: string,
    limit?: string
  ): Promise<PagedResult<Prisma.TrainerGetPayload<Record<string, never>>>> {
    const { skip, take, page: p, limit: l } = parsePage(page, limit);
    const where: Prisma.TrainerWhereInput = { organizationId, deletedAt: null };
    const [data, total] = await Promise.all([
      this.prisma.trainer.findMany({ where, orderBy: { createdAt: "desc" }, skip, take }),
      this.prisma.trainer.count({ where })
    ]);
    return { data, total, page: p, limit: l };
  }

  async getTrainer(id: string) {
    const trainer = await this.prisma.trainer.findFirst({ where: { id, deletedAt: null } });
    if (!trainer) throw new NotFoundException("Trainer was not found.");
    return trainer;
  }

  async updateTrainer(id: string, input: UpdateTrainerDto) {
    await this.getTrainer(id);
    const trainer = await this.prisma.trainer.update({
      where: { id },
      data: this.trainerData(input)
    });
    await this.audit.record({
      organizationId: trainer.organizationId,
      action: "trainer.updated",
      entityType: "Trainer",
      entityId: trainer.id
    });
    return trainer;
  }

  async createPlan(input: CreatePlanDto) {
    const plan = await this.prisma.commercialPlan.create({ data: this.planData(input) });
    await this.audit.record({
      organizationId: plan.organizationId,
      action: "plan.created",
      entityType: "CommercialPlan",
      entityId: plan.id
    });
    return plan;
  }

  async listPlans(
    organizationId: string,
    page?: string,
    limit?: string
  ): Promise<PagedResult<Prisma.CommercialPlanGetPayload<Record<string, never>>>> {
    const { skip, take, page: p, limit: l } = parsePage(page, limit);
    const where: Prisma.CommercialPlanWhereInput = { organizationId, deletedAt: null };
    const [data, total] = await Promise.all([
      this.prisma.commercialPlan.findMany({ where, orderBy: { createdAt: "desc" }, skip, take }),
      this.prisma.commercialPlan.count({ where })
    ]);
    return { data, total, page: p, limit: l };
  }

  async getPlan(id: string) {
    const plan = await this.prisma.commercialPlan.findFirst({ where: { id, deletedAt: null } });
    if (!plan) throw new NotFoundException("Plan was not found.");
    return plan;
  }

  async updatePlan(id: string, input: UpdatePlanDto) {
    await this.getPlan(id);
    const plan = await this.prisma.commercialPlan.update({
      where: { id },
      data: this.planData(input)
    });
    await this.audit.record({
      organizationId: plan.organizationId,
      action: "plan.updated",
      entityType: "CommercialPlan",
      entityId: plan.id
    });
    return plan;
  }

  async createStudentMembership(input: CreateStudentMembershipDto) {
    const membership = await this.prisma.studentMembership.create({
      data: {
        organizationId: input.organizationId,
        studentId: input.studentId,
        planId: input.planId,
        startsAt: new Date(input.startsAt),
        expiresAt: new Date(input.expiresAt),
        renewedFromId: input.renewedFromId ?? null,
        status: input.status ?? "ACTIVE"
      }
    });
    await this.audit.record({
      organizationId: membership.organizationId,
      action: "studentMembership.created",
      entityType: "StudentMembership",
      entityId: membership.id
    });
    await this.createNotification({
      organizationId: membership.organizationId,
      title: "Renovacion realizada",
      message: "Se registro una membresia de alumno.",
      entityType: "StudentMembership",
      entityId: membership.id
    });
    return membership;
  }

  async listStudentMemberships(
    organizationId: string,
    status?: string,
    page?: string,
    limit?: string
  ) {
    const { skip, take, page: p, limit: l } = parsePage(page, limit);
    const where: Prisma.StudentMembershipWhereInput = { organizationId };
    if (status) where.status = status as never;

    const [data, total] = await Promise.all([
      this.prisma.studentMembership.findMany({
        where,
        include: { student: true, plan: true },
        orderBy: { expiresAt: "asc" },
        skip,
        take
      }),
      this.prisma.studentMembership.count({ where })
    ]);
    return { data, total, page: p, limit: l };
  }

  async createAttendance(input: CreateAttendanceDto) {
    const attendance = await this.prisma.attendanceRecord.create({
      data: {
        organizationId: input.organizationId,
        branchId: input.branchId ?? null,
        studentId: input.studentId,
        method: input.method ?? "MANUAL",
        occurredAt: input.occurredAt ? new Date(input.occurredAt) : new Date(),
        notes: input.notes ?? null
      }
    });
    await this.audit.record({
      organizationId: attendance.organizationId,
      action: "attendance.created",
      entityType: "AttendanceRecord",
      entityId: attendance.id
    });
    return attendance;
  }

  async listAttendances(
    organizationId: string,
    studentId?: string,
    date?: string,
    page?: string,
    limit?: string
  ) {
    const { skip, take, page: p, limit: l } = parsePage(page, limit);
    const start = date ? new Date(`${date}T00:00:00.000Z`) : undefined;
    const end = date ? new Date(`${date}T23:59:59.999Z`) : undefined;
    const where: Prisma.AttendanceRecordWhereInput = { organizationId };
    if (studentId) where.studentId = studentId;
    if (start && end) where.occurredAt = { gte: start, lte: end };

    const [data, total] = await Promise.all([
      this.prisma.attendanceRecord.findMany({
        where,
        include: { student: true, branch: true },
        orderBy: { occurredAt: "desc" },
        skip,
        take
      }),
      this.prisma.attendanceRecord.count({ where })
    ]);
    return { data, total, page: p, limit: l };
  }

  async createEvent(input: CreateOperationalEventDto) {
    return this.prisma.operationalEvent.create({
      data: {
        ...input,
        startsAt: new Date(input.startsAt),
        endsAt: input.endsAt ? new Date(input.endsAt) : null
      }
    });
  }

  async listEvents(organizationId: string, page?: string, limit?: string) {
    const { skip, take, page: p, limit: l } = parsePage(page, limit);
    const where: Prisma.OperationalEventWhereInput = { organizationId };
    const [data, total] = await Promise.all([
      this.prisma.operationalEvent.findMany({ where, orderBy: { startsAt: "asc" }, skip, take }),
      this.prisma.operationalEvent.count({ where })
    ]);
    return { data, total, page: p, limit: l };
  }

  async createNotification(input: CreateNotificationDto) {
    return this.prisma.internalNotification.create({
      data: { ...input, entityType: input.entityType ?? null, entityId: input.entityId ?? null }
    });
  }

  async listNotifications(organizationId: string, page?: string, limit?: string) {
    const { skip, take, page: p, limit: l } = parsePage(page, limit);
    const where: Prisma.InternalNotificationWhereInput = { organizationId };
    const [data, total] = await Promise.all([
      this.prisma.internalNotification.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take
      }),
      this.prisma.internalNotification.count({ where })
    ]);
    return { data, total, page: p, limit: l };
  }

  async upsertBusinessSettings(input: UpsertBusinessSettingsDto) {
    return this.prisma.businessSettings.upsert({
      where: { organizationId: input.organizationId },
      create: this.businessSettingsData(input),
      update: this.businessSettingsData(input)
    });
  }

  async getBusinessSettings(organizationId: string) {
    return this.prisma.businessSettings.findUnique({ where: { organizationId } });
  }

  async getReports(organizationId: string) {
    const [activeStudents, inactiveStudents, activeMemberships, expiredMemberships, attendances] =
      await Promise.all([
        this.prisma.student.count({ where: { organizationId, status: "ACTIVE", deletedAt: null } }),
        this.prisma.student.count({
          where: { organizationId, status: { in: ["SUSPENDED", "DROPPED"] }, deletedAt: null }
        }),
        this.prisma.studentMembership.count({ where: { organizationId, status: "ACTIVE" } }),
        this.prisma.studentMembership.count({ where: { organizationId, status: "EXPIRED" } }),
        this.prisma.attendanceRecord.count({ where: { organizationId } })
      ]);
    return { activeStudents, inactiveStudents, activeMemberships, expiredMemberships, attendances };
  }

  private studentData(input: CreateStudentDto): Prisma.StudentUncheckedCreateInput {
    return {
      organizationId: input.organizationId,
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email ?? null,
      phone: input.phone ?? null,
      photoUrl: input.photoUrl ?? null,
      status: input.status ?? "ACTIVE",
      notes: input.notes ?? null
    };
  }

  private trainerData(input: CreateTrainerDto): Prisma.TrainerUncheckedCreateInput {
    return {
      organizationId: input.organizationId,
      branchId: input.branchId ?? null,
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email ?? null,
      phone: input.phone ?? null,
      photoUrl: input.photoUrl ?? null,
      specialties: input.specialties ?? null,
      bio: input.bio ?? null,
      status: input.status ?? "ACTIVE"
    };
  }

  private planData(input: CreatePlanDto): Prisma.CommercialPlanUncheckedCreateInput {
    return {
      organizationId: input.organizationId,
      name: input.name,
      description: input.description ?? null,
      priceCents: input.priceCents,
      currency: input.currency.toUpperCase(),
      durationDays: input.durationDays,
      frequency: input.frequency,
      restrictions: input.restrictions ?? null,
      autoRenew: input.autoRenew ?? false,
      status: input.status ?? "ACTIVE"
    };
  }

  private businessSettingsData(
    input: UpsertBusinessSettingsDto
  ): Prisma.BusinessSettingsUncheckedCreateInput {
    return {
      organizationId: input.organizationId,
      openingHours: input.openingHours ?? null,
      membershipPolicies: input.membershipPolicies ?? null,
      attendanceSettings: input.attendanceSettings ?? null,
      fiscalData: input.fiscalData ?? null,
      currency: input.currency.toUpperCase(),
      language: input.language.toLowerCase(),
      generalPreferences: input.generalPreferences ?? null
    };
  }
}
