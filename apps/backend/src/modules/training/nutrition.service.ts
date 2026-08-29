import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import type { Prisma } from "@prisma/client";

import { AuditService } from "../core/audit/audit.service.js";
import { assertStaff, resolveStudentScope } from "../core/auth/student-scope.js";
import type { PublicUser } from "../core/users/public-user.js";
import { PrismaService } from "../prisma/prisma.service.js";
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
import { NutritionAssignmentStatusDto, NutritionPlanStatusDto } from "./dto/nutrition.dto.js";

/** Normaliza "YYYY-MM-DD" a medianoche UTC para que el día sea estable sin importar TZ. */
function parseDayUtc(value: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new BadRequestException("Date must be in YYYY-MM-DD format.");
  }
  return new Date(`${value}T00:00:00.000Z`);
}

function dayKeyUtc(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function parsePage(
  page?: string,
  limit?: string
): { skip: number; take: number; page: number; limit: number } {
  const p = Math.max(1, parseInt(page ?? "1", 10) || 1);
  const l = Math.min(200, Math.max(1, parseInt(limit ?? "50", 10) || 50));
  return { skip: (p - 1) * l, take: l, page: p, limit: l };
}

const versionWithMeals = {
  meals: {
    orderBy: [{ dayOfWeek: "asc" }, { order: "asc" }],
    include: { items: true }
  }
} satisfies Prisma.NutritionPlanVersionInclude;

/**
 * Planes de alimentación con el mismo patrón que las rutinas:
 * NutritionPlan → NutritionPlanVersion → NutritionMeal → NutritionMealItem.
 */
@Injectable()
export class NutritionService {
  constructor(
    @Inject(PrismaService)
    private readonly prisma: PrismaService,
    @Inject(AuditService)
    private readonly audit: AuditService
  ) {}

  async createPlan(input: CreateNutritionPlanDto, user?: PublicUser) {
    assertStaff(user);
    const plan = await this.prisma.nutritionPlan.create({
      data: {
        organizationId: input.organizationId,
        trainerId: input.trainerId ?? null,
        name: input.name,
        objective: input.objective ?? null,
        status: "ACTIVE",
        versions: {
          create: {
            version: 1,
            notes: input.notes ?? null,
            targetCalories: input.targetCalories ?? null,
            targetProteinG: input.targetProteinG ?? null,
            targetCarbsG: input.targetCarbsG ?? null,
            targetFatG: input.targetFatG ?? null
          }
        }
      },
      include: { versions: { include: versionWithMeals } }
    });
    await this.audit.record({
      organizationId: plan.organizationId,
      action: "nutritionPlan.created",
      entityType: "NutritionPlan",
      entityId: plan.id
    });
    return plan;
  }

  async listPlans(organizationId: string, page?: string, limit?: string, user?: PublicUser) {
    assertStaff(user);
    const { skip, take, page: p, limit: l } = parsePage(page, limit);
    const where: Prisma.NutritionPlanWhereInput = { organizationId, archivedAt: null };
    const [data, total] = await Promise.all([
      this.prisma.nutritionPlan.findMany({
        where,
        include: {
          versions: { orderBy: { version: "desc" }, take: 1, include: versionWithMeals },
          assignments: { where: { status: "ACTIVE" }, select: { id: true, studentId: true } }
        },
        orderBy: { createdAt: "desc" },
        skip,
        take
      }),
      this.prisma.nutritionPlan.count({ where })
    ]);
    return { data, total, page: p, limit: l };
  }

  async getPlan(id: string, organizationId: string, user?: PublicUser) {
    assertStaff(user);
    const plan = await this.prisma.nutritionPlan.findFirst({
      where: { id, organizationId, archivedAt: null },
      include: { versions: { orderBy: { version: "desc" }, take: 1, include: versionWithMeals } }
    });
    if (!plan) throw new NotFoundException("Nutrition plan was not found.");
    return plan;
  }

  async updatePlan(id: string, input: UpdateNutritionPlanDto, user?: PublicUser) {
    assertStaff(user);
    const plan = await this.prisma.nutritionPlan.findFirst({
      where: { id, organizationId: input.organizationId },
      include: { versions: { orderBy: { version: "desc" }, take: 1 } }
    });
    if (!plan) throw new NotFoundException("Nutrition plan was not found.");

    const data: Prisma.NutritionPlanUpdateInput = {};
    if (input.name !== undefined) data.name = input.name;
    if (input.objective !== undefined) data.objective = input.objective;
    if (input.status !== undefined) {
      data.status = input.status;
      if (input.status === NutritionPlanStatusDto.ARCHIVED) data.archivedAt = new Date();
    }
    const version = plan.versions.at(0);
    const versionData: Prisma.NutritionPlanVersionUpdateInput = {};
    if (input.targetCalories !== undefined) versionData.targetCalories = input.targetCalories;
    if (input.targetProteinG !== undefined) versionData.targetProteinG = input.targetProteinG;
    if (input.targetCarbsG !== undefined) versionData.targetCarbsG = input.targetCarbsG;
    if (input.targetFatG !== undefined) versionData.targetFatG = input.targetFatG;

    const [updated] = await this.prisma.$transaction([
      this.prisma.nutritionPlan.update({
        where: { id },
        data,
        include: { versions: { orderBy: { version: "desc" }, take: 1, include: versionWithMeals } }
      }),
      ...(version && Object.keys(versionData).length > 0
        ? [
            this.prisma.nutritionPlanVersion.update({
              where: { id: version.id },
              data: versionData
            })
          ]
        : [])
    ]);
    return updated;
  }

  private async getVersion(versionId: string) {
    const version = await this.prisma.nutritionPlanVersion.findUnique({
      where: { id: versionId }
    });
    if (!version) throw new NotFoundException("Nutrition plan version was not found.");
    return version;
  }

  async addMeal(versionId: string, input: AddNutritionMealDto, user?: PublicUser) {
    assertStaff(user);
    await this.getVersion(versionId);
    let order = input.order;
    if (order === undefined) {
      const last = await this.prisma.nutritionMeal.findFirst({
        where: { nutritionPlanVersionId: versionId, dayOfWeek: input.dayOfWeek ?? null },
        orderBy: { order: "desc" },
        select: { order: true }
      });
      order = (last?.order ?? 0) + 1;
    }
    return this.prisma.nutritionMeal.create({
      data: {
        nutritionPlanVersionId: versionId,
        dayOfWeek: input.dayOfWeek ?? null,
        order,
        name: input.name,
        time: input.time ?? null,
        notes: input.notes ?? null
      },
      include: { items: true }
    });
  }

  async updateMeal(id: string, input: UpdateNutritionMealDto, user?: PublicUser) {
    assertStaff(user);
    const existing = await this.prisma.nutritionMeal.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException("Meal was not found.");

    const data: Prisma.NutritionMealUpdateInput = {};
    if (input.dayOfWeek !== undefined) data.dayOfWeek = input.dayOfWeek;
    if (input.order !== undefined) data.order = input.order;
    if (input.name !== undefined) data.name = input.name;
    if (input.time !== undefined) data.time = input.time;
    if (input.notes !== undefined) data.notes = input.notes;

    return this.prisma.nutritionMeal.update({ where: { id }, data, include: { items: true } });
  }

  async removeMeal(id: string, user?: PublicUser): Promise<{ success: true }> {
    assertStaff(user);
    const existing = await this.prisma.nutritionMeal.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException("Meal was not found.");
    await this.prisma.$transaction([
      this.prisma.nutritionMealItem.deleteMany({ where: { mealId: id } }),
      this.prisma.nutritionMeal.delete({ where: { id } })
    ]);
    return { success: true };
  }

  async addItem(mealId: string, input: AddNutritionItemDto, user?: PublicUser) {
    assertStaff(user);
    const meal = await this.prisma.nutritionMeal.findUnique({ where: { id: mealId } });
    if (!meal) throw new NotFoundException("Meal was not found.");
    return this.prisma.nutritionMealItem.create({
      data: {
        mealId,
        foodName: input.foodName,
        quantity: input.quantity ?? null,
        unit: input.unit ?? null,
        calories: input.calories ?? null,
        proteinG: input.proteinG ?? null,
        carbsG: input.carbsG ?? null,
        fatG: input.fatG ?? null,
        notes: input.notes ?? null
      }
    });
  }

  async updateItem(id: string, input: UpdateNutritionItemDto, user?: PublicUser) {
    assertStaff(user);
    const existing = await this.prisma.nutritionMealItem.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException("Meal item was not found.");

    const data: Prisma.NutritionMealItemUpdateInput = {};
    if (input.foodName !== undefined) data.foodName = input.foodName;
    if (input.quantity !== undefined) data.quantity = input.quantity;
    if (input.unit !== undefined) data.unit = input.unit;
    if (input.calories !== undefined) data.calories = input.calories;
    if (input.proteinG !== undefined) data.proteinG = input.proteinG;
    if (input.carbsG !== undefined) data.carbsG = input.carbsG;
    if (input.fatG !== undefined) data.fatG = input.fatG;
    if (input.notes !== undefined) data.notes = input.notes;

    return this.prisma.nutritionMealItem.update({ where: { id }, data });
  }

  async removeItem(id: string, user?: PublicUser): Promise<{ success: true }> {
    assertStaff(user);
    const existing = await this.prisma.nutritionMealItem.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException("Meal item was not found.");
    await this.prisma.nutritionMealItem.delete({ where: { id } });
    return { success: true };
  }

  async assignPlan(input: AssignNutritionPlanDto, user?: PublicUser) {
    assertStaff(user);
    const plan = await this.prisma.nutritionPlan.findFirst({
      where: { id: input.nutritionPlanId, organizationId: input.organizationId, archivedAt: null },
      include: { versions: { orderBy: { version: "desc" }, take: 1 } }
    });
    const version = plan?.versions.at(0);
    if (!plan || !version) throw new NotFoundException("Nutrition plan was not found.");

    // Un alumno tiene un solo plan alimentario activo.
    const [, assignment] = await this.prisma.$transaction([
      this.prisma.nutritionAssignment.updateMany({
        where: {
          organizationId: input.organizationId,
          studentId: input.studentId,
          status: "ACTIVE"
        },
        data: { status: "CANCELLED", endsAt: new Date() }
      }),
      this.prisma.nutritionAssignment.create({
        data: {
          organizationId: input.organizationId,
          nutritionPlanId: plan.id,
          nutritionPlanVersionId: version.id,
          studentId: input.studentId,
          notes: input.notes ?? null
        },
        include: {
          nutritionPlan: true,
          planVersion: { include: versionWithMeals },
          student: true
        }
      })
    ]);
    return assignment;
  }

  async updateAssignment(id: string, input: UpdateNutritionAssignmentDto, user?: PublicUser) {
    assertStaff(user);
    const assignment = await this.prisma.nutritionAssignment.findFirst({
      where: { id, organizationId: input.organizationId }
    });
    if (!assignment) throw new NotFoundException("Nutrition assignment was not found.");
    return this.prisma.nutritionAssignment.update({
      where: { id },
      data: {
        status: input.status,
        endsAt: input.status === NutritionAssignmentStatusDto.ACTIVE ? null : new Date()
      }
    });
  }

  /**
   * Asignaciones de nutrición. Es lo que consume el portal del alumno:
   * el scope fuerza que un alumno solo vea su propio plan (con comidas e items).
   */
  async listAssignments(
    organizationId: string,
    studentId?: string,
    status?: string,
    user?: PublicUser
  ) {
    const scope = resolveStudentScope(user, studentId, organizationId);
    organizationId = scope.organizationId ?? organizationId;
    studentId = scope.studentId;
    const where: Prisma.NutritionAssignmentWhereInput = { organizationId };
    if (studentId) where.studentId = studentId;
    if (status) where.status = status as never;
    return this.prisma.nutritionAssignment.findMany({
      where,
      include: {
        nutritionPlan: true,
        planVersion: { include: versionWithMeals },
        student: true
      },
      orderBy: { assignedAt: "desc" }
    });
  }

  /** Vista principal de la sección Nutrición: alumnos con su plan activo. */
  async studentNutrition(organizationId: string, user?: PublicUser) {
    assertStaff(user);
    const students = await this.prisma.student.findMany({
      where: { organizationId, deletedAt: null, status: { in: ["ACTIVE", "SUSPENDED"] } },
      orderBy: [{ firstName: "asc" }, { lastName: "asc" }],
      include: {
        nutritionAssignments: {
          where: { status: "ACTIVE" },
          orderBy: { assignedAt: "desc" },
          take: 1,
          include: { nutritionPlan: true }
        }
      }
    });
    return students.map((student) => {
      const assignment = student.nutritionAssignments.at(0) ?? null;
      return {
        id: student.id,
        firstName: student.firstName,
        lastName: student.lastName,
        email: student.email,
        status: student.status,
        assignment: assignment
          ? {
              id: assignment.id,
              nutritionPlanId: assignment.nutritionPlanId,
              planName: assignment.nutritionPlan.name,
              startsAt: assignment.startsAt
            }
          : null
      };
    });
  }

  // ─── Diario de comidas (el alumno registra lo que come, estilo Fitia) ──────

  async listFoods(organizationId?: string, search?: string, limit?: string) {
    const take = Math.min(200, Math.max(1, parseInt(limit ?? "50", 10) || 50));
    const scopeFilter: Prisma.FoodItemWhereInput[] = [{ scope: "GLOBAL" }];
    if (organizationId) scopeFilter.push({ organizationId });
    const where: Prisma.FoodItemWhereInput = { archivedAt: null, OR: scopeFilter };
    if (search) where.name = { contains: search, mode: "insensitive" };
    return this.prisma.foodItem.findMany({ where, orderBy: { name: "asc" }, take });
  }

  async createFood(input: CreateFoodDto, user?: PublicUser) {
    assertStaff(user);
    return this.prisma.foodItem.create({
      data: {
        organizationId: input.organizationId ?? null,
        scope: input.organizationId ? "ORGANIZATION" : "GLOBAL",
        name: input.name,
        category: input.category ?? null,
        servingLabel: input.servingLabel ?? null,
        servingGrams: input.servingGrams ?? null,
        caloriesPer100: input.caloriesPer100,
        proteinPer100: input.proteinPer100,
        carbsPer100: input.carbsPer100,
        fatPer100: input.fatPer100
      }
    });
  }

  /**
   * Registra una comida del alumno. Si viene foodItemId, los macros se calculan
   * en el server a partir de la cantidad; si no, se aceptan macros manuales.
   */
  async logMeal(input: LogMealDto, user?: PublicUser) {
    const scope = resolveStudentScope(user, input.studentId, input.organizationId);
    const organizationId = scope.organizationId ?? input.organizationId;
    const studentId = scope.studentId ?? input.studentId;
    const loggedDate = parseDayUtc(input.date);

    let foodName = input.foodName?.trim() ?? "";
    let calories = input.calories ?? 0;
    let proteinG = input.proteinG ?? 0;
    let carbsG = input.carbsG ?? 0;
    let fatG = input.fatG ?? 0;
    let quantityGrams = input.quantityGrams ?? null;

    if (input.foodItemId) {
      const food = await this.prisma.foodItem.findFirst({
        where: {
          id: input.foodItemId,
          archivedAt: null,
          OR: [{ scope: "GLOBAL" }, { organizationId }]
        }
      });
      if (!food) throw new NotFoundException("Food item was not found.");

      let grams = input.quantityGrams ?? null;
      if (grams == null && input.servings != null && food.servingGrams != null) {
        grams = input.servings * food.servingGrams;
      }
      if (grams == null || grams <= 0) {
        throw new BadRequestException("quantityGrams (or servings) is required for catalog foods.");
      }
      const factor = grams / 100;
      foodName = food.name;
      calories = round1(food.caloriesPer100 * factor);
      proteinG = round1(food.proteinPer100 * factor);
      carbsG = round1(food.carbsPer100 * factor);
      fatG = round1(food.fatPer100 * factor);
      quantityGrams = grams;
    } else if (!foodName) {
      throw new BadRequestException("foodName is required for manual entries.");
    }

    return this.prisma.nutritionLogEntry.create({
      data: {
        organizationId,
        studentId,
        foodItemId: input.foodItemId ?? null,
        foodName,
        mealType: input.mealType,
        quantityGrams,
        servings: input.servings ?? null,
        calories,
        proteinG,
        carbsG,
        fatG,
        notes: input.notes ?? null,
        loggedDate
      }
    });
  }

  async listLogs(organizationId: string, studentId?: string, date?: string, user?: PublicUser) {
    const scope = resolveStudentScope(user, studentId, organizationId);
    organizationId = scope.organizationId ?? organizationId;
    studentId = scope.studentId;
    const where: Prisma.NutritionLogEntryWhereInput = { organizationId };
    if (studentId) where.studentId = studentId;
    if (date) where.loggedDate = parseDayUtc(date);
    return this.prisma.nutritionLogEntry.findMany({
      where,
      orderBy: [{ loggedDate: "desc" }, { createdAt: "asc" }]
    });
  }

  async deleteLog(id: string, user?: PublicUser): Promise<{ success: true }> {
    const entry = await this.prisma.nutritionLogEntry.findUnique({ where: { id } });
    if (!entry) throw new NotFoundException("Log entry was not found.");
    if (user?.accountType === "STUDENT" && entry.studentId !== user.studentProfile?.id) {
      throw new ForbiddenException("Students can only delete their own entries.");
    }
    await this.prisma.nutritionLogEntry.delete({ where: { id } });
    return { success: true };
  }

  /**
   * Resumen del diario por día (últimos N días) contra los objetivos del plan
   * activo. Es la vista de "medición" del entrenador y el header del alumno.
   */
  async nutritionSummary(
    organizationId: string,
    studentId: string,
    days?: string,
    user?: PublicUser
  ) {
    const scope = resolveStudentScope(user, studentId, organizationId);
    organizationId = scope.organizationId ?? organizationId;
    studentId = scope.studentId ?? studentId;
    const rangeDays = Math.min(90, Math.max(1, parseInt(days ?? "7", 10) || 7));
    const today = parseDayUtc(dayKeyUtc(new Date()));
    const from = new Date(today.getTime() - (rangeDays - 1) * 24 * 60 * 60 * 1000);

    const [entries, assignment] = await Promise.all([
      this.prisma.nutritionLogEntry.findMany({
        where: { organizationId, studentId, loggedDate: { gte: from } },
        orderBy: [{ loggedDate: "desc" }, { createdAt: "asc" }]
      }),
      this.prisma.nutritionAssignment.findFirst({
        where: { organizationId, studentId, status: "ACTIVE" },
        orderBy: { assignedAt: "desc" },
        include: { planVersion: true, nutritionPlan: true }
      })
    ]);

    const byDay = new Map<string, typeof entries>();
    for (const entry of entries) {
      const key = dayKeyUtc(entry.loggedDate);
      byDay.set(key, [...(byDay.get(key) ?? []), entry]);
    }

    const daysOut = [...byDay.entries()]
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([date, dayEntries]) => ({
        date,
        calories: round1(dayEntries.reduce((sum, item) => sum + item.calories, 0)),
        proteinG: round1(dayEntries.reduce((sum, item) => sum + item.proteinG, 0)),
        carbsG: round1(dayEntries.reduce((sum, item) => sum + item.carbsG, 0)),
        fatG: round1(dayEntries.reduce((sum, item) => sum + item.fatG, 0)),
        entries: dayEntries
      }));

    return {
      targets: assignment?.planVersion
        ? {
            planName: assignment.nutritionPlan.name,
            calories: assignment.planVersion.targetCalories,
            proteinG: assignment.planVersion.targetProteinG,
            carbsG: assignment.planVersion.targetCarbsG,
            fatG: assignment.planVersion.targetFatG
          }
        : null,
      days: daysOut
    };
  }
}
