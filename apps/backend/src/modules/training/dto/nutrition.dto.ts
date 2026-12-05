import { IsEnum, IsInt, IsNumber, IsOptional, IsString, Max, Min } from "class-validator";

export enum NutritionPlanStatusDto {
  DRAFT = "DRAFT",
  ACTIVE = "ACTIVE",
  ARCHIVED = "ARCHIVED"
}

export class CreateNutritionPlanDto {
  @IsString() organizationId!: string;
  @IsOptional() @IsString() trainerId?: string;
  @IsString() name!: string;
  @IsOptional() @IsString() objective?: string;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsInt() targetCalories?: number;
  @IsOptional() @IsInt() targetProteinG?: number;
  @IsOptional() @IsInt() targetCarbsG?: number;
  @IsOptional() @IsInt() targetFatG?: number;
}

export class UpdateNutritionPlanDto {
  @IsString() organizationId!: string;
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() objective?: string;
  @IsOptional() @IsEnum(NutritionPlanStatusDto) status?: NutritionPlanStatusDto;
  @IsOptional() @IsInt() targetCalories?: number;
  @IsOptional() @IsInt() targetProteinG?: number;
  @IsOptional() @IsInt() targetCarbsG?: number;
  @IsOptional() @IsInt() targetFatG?: number;
}

export class AddNutritionMealDto {
  @IsOptional() @IsInt() @Min(1) @Max(7) dayOfWeek?: number;
  @IsOptional() @IsInt() @Min(1) order?: number;
  @IsString() name!: string;
  @IsOptional() @IsString() time?: string;
  @IsOptional() @IsString() notes?: string;
}

export class UpdateNutritionMealDto {
  @IsOptional() @IsInt() @Min(1) @Max(7) dayOfWeek?: number;
  @IsOptional() @IsInt() @Min(1) order?: number;
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() time?: string;
  @IsOptional() @IsString() notes?: string;
}

export class AddNutritionItemDto {
  @IsString() foodName!: string;
  @IsOptional() @IsNumber() quantity?: number;
  @IsOptional() @IsString() unit?: string;
  @IsOptional() @IsInt() calories?: number;
  @IsOptional() @IsNumber() proteinG?: number;
  @IsOptional() @IsNumber() carbsG?: number;
  @IsOptional() @IsNumber() fatG?: number;
  @IsOptional() @IsString() notes?: string;
}

export class UpdateNutritionItemDto {
  @IsOptional() @IsString() foodName?: string;
  @IsOptional() @IsNumber() quantity?: number;
  @IsOptional() @IsString() unit?: string;
  @IsOptional() @IsInt() calories?: number;
  @IsOptional() @IsNumber() proteinG?: number;
  @IsOptional() @IsNumber() carbsG?: number;
  @IsOptional() @IsNumber() fatG?: number;
  @IsOptional() @IsString() notes?: string;
}

export class AssignNutritionPlanDto {
  @IsString() organizationId!: string;
  @IsString() nutritionPlanId!: string;
  @IsString() studentId!: string;
  @IsOptional() @IsString() notes?: string;
}

export enum NutritionAssignmentStatusDto {
  ACTIVE = "ACTIVE",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED"
}

export class UpdateNutritionAssignmentDto {
  @IsString() organizationId!: string;
  @IsEnum(NutritionAssignmentStatusDto) status!: NutritionAssignmentStatusDto;
}

// ─── Diario de comidas (registro del alumno estilo Fitia) ────────────────────

export enum MealTypeDto {
  BREAKFAST = "BREAKFAST",
  MID_MORNING = "MID_MORNING",
  LUNCH = "LUNCH",
  SNACK = "SNACK",
  PRE_WORKOUT = "PRE_WORKOUT",
  POST_WORKOUT = "POST_WORKOUT",
  DINNER = "DINNER",
  OTHER = "OTHER"
}

export class CreateFoodDto {
  @IsOptional() @IsString() organizationId?: string;
  @IsString() name!: string;
  @IsOptional() @IsString() category?: string;
  @IsOptional() @IsString() servingLabel?: string;
  @IsOptional() @IsNumber() servingGrams?: number;
  @IsNumber() @Min(0) caloriesPer100!: number;
  @IsNumber() @Min(0) proteinPer100!: number;
  @IsNumber() @Min(0) carbsPer100!: number;
  @IsNumber() @Min(0) fatPer100!: number;
}

export class LogMealDto {
  @IsString() organizationId!: string;
  @IsString() studentId!: string;
  /** Fecha del consumo en formato YYYY-MM-DD. */
  @IsString() date!: string;
  @IsEnum(MealTypeDto) mealType!: MealTypeDto;

  // Opción A: alimento del catálogo + cantidad (los macros los calcula el server).
  @IsOptional() @IsString() foodItemId?: string;
  @IsOptional() @IsNumber() @Min(0) quantityGrams?: number;
  @IsOptional() @IsNumber() @Min(0) servings?: number;

  // Opción B: entrada manual (nombre + macros a mano).
  @IsOptional() @IsString() foodName?: string;
  @IsOptional() @IsNumber() @Min(0) calories?: number;
  @IsOptional() @IsNumber() @Min(0) proteinG?: number;
  @IsOptional() @IsNumber() @Min(0) carbsG?: number;
  @IsOptional() @IsNumber() @Min(0) fatG?: number;

  @IsOptional() @IsString() notes?: string;
}
