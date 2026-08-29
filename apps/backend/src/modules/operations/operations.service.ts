import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import type { Prisma } from "@prisma/client";

import { AuditService } from "../core/audit/audit.service.js";
import { hashPassword } from "../core/auth/auth-tokens.js";
import { PrismaService } from "../prisma/prisma.service.js";
import type {
  CreateAttendanceDto,
  CreateNotificationDto,
  CreatePlanDto,
  CreateStudentDto,
  CreateStudentMembershipDto,
  CreateTrainerDto,
  ScheduleEventDto,
  StudentAccessDto,
  UpdatePlanDto,
  UpdateScheduleEventDto,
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
    const student = input.createAccess
      ? await this.createStudentWithAccess(input)
      : await this.prisma.student.create({ data: this.studentData(input) });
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

  /**
   * Alta de alumno con acceso al portal: crea (o vincula) el User con contraseña
   * y la Membership STUDENT en la misma transacción, para que el student-login
   * y el OrganizationGuard funcionen desde el primer momento.
   */
  private async createStudentWithAccess(input: CreateStudentDto) {
    const email = input.email?.trim().toLowerCase();
    if (!email) {
      throw new BadRequestException("Email is required to create portal access.");
    }
    if (!input.accessPassword || input.accessPassword.length < 8) {
      throw new BadRequestException("Portal password must be at least 8 characters long.");
    }
    const passwordHash = await hashPassword(input.accessPassword);

    return this.prisma.$transaction(async (tx) => {
      const user = await this.ensureStudentUser(tx, {
        organizationId: input.organizationId,
        email,
        firstName: input.firstName,
        lastName: input.lastName,
        phone: input.phone ?? null,
        passwordHash
      });
      return tx.student.create({
        data: { ...this.studentData(input), email, userId: user.id }
      });
    });
  }

  /** Habilita acceso al portal para un alumno ya existente. */
  async createStudentAccess(id: string, input: StudentAccessDto) {
    const student = await this.getStudent(id, input.organizationId);
    const email = student.email?.trim().toLowerCase();
    if (!email) {
      throw new BadRequestException("The student needs an email before enabling portal access.");
    }
    if (!input.password || input.password.length < 8) {
      throw new BadRequestException("Portal password must be at least 8 characters long.");
    }
    const passwordHash = await hashPassword(input.password);

    const updated = await this.prisma.$transaction(async (tx) => {
      const user = await this.ensureStudentUser(tx, {
        organizationId: student.organizationId,
        email,
        firstName: student.firstName,
        lastName: student.lastName,
        phone: student.phone,
        passwordHash
      });
      return tx.student.update({ where: { id: student.id }, data: { userId: user.id } });
    });
    await this.audit.record({
      organizationId: student.organizationId,
      action: "student.accessCreated",
      entityType: "Student",
      entityId: student.id
    });
    return { ...updated, hasAccess: true };
  }

  /** Resetea la contraseña del portal del alumno y revoca sus sesiones activas. */
  async resetStudentPassword(id: string, input: StudentAccessDto) {
    const student = await this.getStudent(id, input.organizationId);
    if (!student.userId) {
      throw new BadRequestException("The student does not have portal access yet.");
    }
    if (!input.password || input.password.length < 8) {
      throw new BadRequestException("Portal password must be at least 8 characters long.");
    }
    const passwordHash = await hashPassword(input.password);
    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: student.userId },
        data: { passwordHash, status: "ACTIVE" }
      }),
      this.prisma.authSession.updateMany({
        where: { userId: student.userId, revokedAt: null },
        data: { revokedAt: new Date() }
      })
    ]);
    await this.audit.record({
      organizationId: student.organizationId,
      action: "student.passwordReset",
      entityType: "Student",
      entityId: student.id
    });
    return { success: true };
  }

  /**
   * Crea o vincula el User de portal de un alumno dentro de una transacción.
   * Rechaza emails que ya pertenecen al staff o a un alumno de otra organización
   * (evita pisar la contraseña de una cuenta ajena).
   */
  private async ensureStudentUser(
    tx: Prisma.TransactionClient,
    params: {
      organizationId: string;
      email: string;
      firstName: string;
      lastName: string;
      phone: string | null;
      passwordHash: string;
    }
  ) {
    const existing = await tx.user.findUnique({
      where: { email: params.email },
      include: { memberships: true }
    });

    if (!existing) {
      const user = await tx.user.create({
        data: {
          firstName: params.firstName,
          lastName: params.lastName,
          email: params.email,
          phone: params.phone,
          passwordHash: params.passwordHash,
          status: "ACTIVE"
        }
      });
      await tx.membership.create({
        data: {
          organizationId: params.organizationId,
          userId: user.id,
          role: "STUDENT",
          status: "ACTIVE"
        }
      });
      return user;
    }

    if (
      existing.systemRole === "SUPER_ADMIN" ||
      existing.memberships.some((membership) => membership.role !== "STUDENT")
    ) {
      throw new ConflictException("That email is already registered with a staff role.");
    }
    const linkedElsewhere = await tx.student.findFirst({
      where: {
        userId: existing.id,
        organizationId: { not: params.organizationId },
        deletedAt: null
      },
      select: { id: true }
    });
    if (linkedElsewhere) {
      throw new ConflictException("That email already belongs to a student in another gym.");
    }

    await tx.user.update({
      where: { id: existing.id },
      data: { passwordHash: params.passwordHash, status: "ACTIVE" }
    });
    const membership = existing.memberships.find(
      (item) => item.organizationId === params.organizationId
    );
    if (!membership) {
      await tx.membership.create({
        data: {
          organizationId: params.organizationId,
          userId: existing.id,
          role: "STUDENT",
          status: "ACTIVE"
        }
      });
    } else if (membership.status !== "ACTIVE") {
      await tx.membership.update({ where: { id: membership.id }, data: { status: "ACTIVE" } });
    }
    return existing;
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
    return {
      data: data.map((student) => ({ ...student, hasAccess: student.userId != null })),
      total,
      page: p,
      limit: l
    };
  }

  async getStudent(id: string, organizationId: string) {
    if (!organizationId) {
      throw new BadRequestException("organizationId is required.");
    }
    const student = await this.prisma.student.findFirst({
      where: { id, organizationId, deletedAt: null },
      include: {
        memberships: { include: { plan: true }, orderBy: { expiresAt: "desc" }, take: 5 },
        attendances: { orderBy: { occurredAt: "desc" }, take: 20 },
        routineAssignments: {
          where: { status: "ACTIVE" },
          include: { routine: true },
          orderBy: { createdAt: "desc" },
          take: 1
        },
        nutritionAssignments: {
          where: { status: "ACTIVE" },
          include: { nutritionPlan: true },
          orderBy: { assignedAt: "desc" },
          take: 1
        },
        workoutSessions: {
          orderBy: { startedAt: "desc" },
          take: 5,
          include: { _count: { select: { sets: true } } }
        },
        fitnessGoals: {
          where: { status: "ACTIVE" },
          orderBy: { createdAt: "desc" },
          take: 5
        }
      }
    });
    if (!student) throw new NotFoundException("Student was not found.");
    return { ...student, hasAccess: student.userId != null };
  }

  async updateStudent(id: string, organizationId: string, input: UpdateStudentDto) {
    await this.getStudent(id, organizationId);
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

  async deleteStudent(id: string, organizationId: string) {
    await this.getStudent(id, organizationId);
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

  // ─── Agenda del gimnasio (clases, turnos, evaluaciones) ────────────────────

  async createScheduleEvent(input: ScheduleEventDto) {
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
      },
      include: { trainer: true }
    });
  }

  async listScheduleEvents(organizationId: string, from?: string, to?: string) {
    const where: Prisma.ScheduleEventWhereInput = { organizationId };
    if (from || to) {
      where.startsAt = {
        ...(from ? { gte: new Date(from) } : {}),
        ...(to ? { lte: new Date(to) } : {})
      };
    }
    return this.prisma.scheduleEvent.findMany({
      where,
      include: { trainer: true },
      orderBy: { startsAt: "asc" }
    });
  }

  async updateScheduleEvent(id: string, input: UpdateScheduleEventDto) {
    const existing = await this.prisma.scheduleEvent.findFirst({
      where: { id, organizationId: input.organizationId }
    });
    if (!existing) throw new NotFoundException("Schedule event was not found.");

    const data: Prisma.ScheduleEventUncheckedUpdateInput = {};
    if (input.trainerId !== undefined) data.trainerId = input.trainerId || null;
    if (input.type !== undefined) data.type = input.type;
    if (input.title !== undefined) data.title = input.title;
    if (input.capacity !== undefined) data.capacity = input.capacity;
    if (input.startsAt !== undefined) data.startsAt = new Date(input.startsAt);
    if (input.endsAt !== undefined) data.endsAt = new Date(input.endsAt);
    if (input.notes !== undefined) data.notes = input.notes;
    if (input.status !== undefined) data.status = input.status;

    return this.prisma.scheduleEvent.update({ where: { id }, data, include: { trainer: true } });
  }

  async deleteScheduleEvent(id: string, organizationId: string) {
    const existing = await this.prisma.scheduleEvent.findFirst({
      where: { id, organizationId }
    });
    if (!existing) throw new NotFoundException("Schedule event was not found.");
    await this.prisma.scheduleEvent.delete({ where: { id } });
    return { success: true };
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
