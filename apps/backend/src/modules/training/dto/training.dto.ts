import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsISO8601,
  IsNumber,
  IsOptional,
  IsString,
  Min
} from "class-validator";

export enum ExerciseScopeDto {
  GLOBAL = "GLOBAL",
  ORGANIZATION = "ORGANIZATION"
}
export enum DifficultyLevelDto {
  BEGINNER = "BEGINNER",
  INTERMEDIATE = "INTERMEDIATE",
  ADVANCED = "ADVANCED"
}
export enum FitnessGoalTypeDto {
  MUSCLE_GAIN = "MUSCLE_GAIN",
  WEIGHT_LOSS = "WEIGHT_LOSS",
  SPORTS_PREPARATION = "SPORTS_PREPARATION",
  REHABILITATION = "REHABILITATION",
  PERFORMANCE = "PERFORMANCE",
  CUSTOM = "CUSTOM"
}

export class CreateExerciseDto {
  @IsOptional() @IsString() organizationId?: string;
  @IsEnum(ExerciseScopeDto) scope!: ExerciseScopeDto;
  @IsString() name!: string;
  @IsString() muscleGroup!: string;
  @IsOptional() @IsString() secondaryMuscles?: string;
  @IsString() category!: string;
  @IsOptional() @IsString() tags?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() tips?: string;
  @IsOptional() @IsString() commonMistakes?: string;
  @IsOptional() @IsString() equipment?: string;
  @IsOptional() @IsEnum(DifficultyLevelDto) difficulty?: DifficultyLevelDto;
  @IsOptional() @IsString() imageUrl?: string;
  @IsOptional() @IsString() videoUrl?: string;
}

export class UpdateExerciseDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() muscleGroup?: string;
  @IsOptional() @IsString() secondaryMuscles?: string;
  @IsOptional() @IsString() category?: string;
  @IsOptional() @IsString() tags?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() tips?: string;
  @IsOptional() @IsString() commonMistakes?: string;
  @IsOptional() @IsString() equipment?: string;
  @IsOptional() @IsEnum(DifficultyLevelDto) difficulty?: DifficultyLevelDto;
  @IsOptional() @IsString() imageUrl?: string;
  @IsOptional() @IsString() videoUrl?: string;
}

export class CreateRoutineDto {
  @IsOptional() @IsString() organizationId?: string;
  @IsOptional() @IsBoolean() isTemplate?: boolean;
  @IsOptional() @IsString() trainerId?: string;
  @IsString() name!: string;
  @IsOptional() @IsString() description?: string;
}

export class CloneRoutineFromTemplateDto {
  @IsString() templateId!: string;
  @IsString() organizationId!: string;
  @IsOptional() @IsString() trainerId?: string;
}

export class AddRoutineExerciseDto {
  @IsString() exerciseId!: string;
  @IsOptional() @IsInt() @Min(1) order?: number;
  @IsOptional() @IsString() blockType?: string;
  @IsOptional() @IsString() supersetGroup?: string;
  @IsOptional() @IsString() progressionType?: string;
  @IsOptional() @IsString() progressionConfig?: string;
  @IsOptional() @IsInt() sets?: number;
  @IsOptional() @IsString() reps?: string;
  @IsOptional() @IsInt() timeSeconds?: number;
  @IsOptional() @IsString() suggestedWeight?: string;
  @IsOptional() @IsInt() restSeconds?: number;
  @IsOptional() @IsString() tempo?: string;
  @IsOptional() @IsString() notes?: string;
}

export class UpdateRoutineExerciseDto {
  @IsOptional() @IsInt() @Min(1) order?: number;
  @IsOptional() @IsString() blockType?: string;
  @IsOptional() @IsString() supersetGroup?: string;
  @IsOptional() @IsString() progressionType?: string;
  @IsOptional() @IsString() progressionConfig?: string;
  @IsOptional() @IsInt() sets?: number;
  @IsOptional() @IsString() reps?: string;
  @IsOptional() @IsInt() timeSeconds?: number;
  @IsOptional() @IsString() suggestedWeight?: string;
  @IsOptional() @IsInt() restSeconds?: number;
  @IsOptional() @IsString() tempo?: string;
  @IsOptional() @IsString() notes?: string;
}

export class AssignRoutineDto {
  @IsString() organizationId!: string;
  @IsString() routineId!: string;
  @IsString() studentId!: string;
  @IsISO8601() startsAt!: string;
  @IsOptional() @IsISO8601() endsAt?: string;
}

export class CreateWorkoutDto {
  @IsString() organizationId!: string;
  @IsString() studentId!: string;
  @IsOptional() @IsString() routineAssignmentId?: string;
  @IsOptional() @IsString() routineVersionId?: string;
  @IsOptional() @IsString() notes?: string;
  @IsOptional() @IsNumber() bodyWeight?: number;
}

export class AddWorkoutSetDto {
  @IsString() exerciseId!: string;
  @IsInt() @Min(1) setNumber!: number;
  @IsOptional() @IsString() clientMutationId?: string;
  @IsOptional() @IsInt() reps?: number;
  @IsOptional() @IsNumber() weight?: number;
  @IsOptional() @IsInt() timeSeconds?: number;
  @IsOptional() @IsNumber() distanceMeters?: number;
  @IsOptional() @IsNumber() rpe?: number;
  @IsOptional() @IsNumber() rir?: number;
  @IsOptional() @IsBoolean() isWarmup?: boolean;
  @IsOptional() @IsString() notes?: string;
}

export class BodyMetricDto {
  @IsString() organizationId!: string;
  @IsString() studentId!: string;
  @IsOptional() @IsNumber() bodyWeight?: number;
  @IsOptional() @IsString() measurements?: string;
}

export class ProgressPhotoDto {
  @IsString() organizationId!: string;
  @IsString() studentId!: string;
  @IsString() photoUrl!: string;
  @IsOptional() @IsString() notes?: string;
}

export class FitnessGoalDto {
  @IsString() organizationId!: string;
  @IsString() studentId!: string;
  @IsOptional() @IsString() trainerId?: string;
  @IsEnum(FitnessGoalTypeDto) type!: FitnessGoalTypeDto;
  @IsString() title!: string;
  @IsOptional() @IsString() target?: string;
}

export class TrainingCommentDto {
  @IsString() organizationId!: string;
  @IsString() studentId!: string;
  @IsOptional() @IsString() trainerId?: string;
  @IsOptional() @IsString() workoutSessionId?: string;
  @IsOptional() @IsString() routineId?: string;
  @IsString() authorType!: string;
  @IsString() message!: string;
}

export enum AssignmentStatusDto {
  ACTIVE = "ACTIVE",
  COMPLETED = "COMPLETED",
  CANCELLED = "CANCELLED"
}

export class UpdateAssignmentStatusDto {
  @IsString() organizationId!: string;
  @IsEnum(AssignmentStatusDto) status!: AssignmentStatusDto;
}

export class PersonalizeRoutineDto {
  @IsString() organizationId!: string;
  @IsString() studentId!: string;
  @IsOptional() @IsString() trainerId?: string;
}

export class AssessmentDto {
  @IsString() organizationId!: string;
  @IsString() studentId!: string;
  @IsOptional() @IsString() trainerId?: string;
  @IsOptional() @IsString() title?: string;
  @IsOptional() @IsNumber() weight?: number;
  @IsOptional() @IsNumber() height?: number;
  @IsOptional() @IsNumber() bmi?: number;
  @IsOptional() @IsNumber() bodyFat?: number;
  @IsOptional() @IsNumber() muscleMass?: number;
  @IsOptional() @IsString() circumferences?: string;
  @IsOptional() @IsString() skinfolds?: string;
  @IsOptional() @IsString() observations?: string;
  @IsOptional() @IsString() photoUrl?: string;
  @IsOptional() @IsISO8601() assessedAt?: string;
}
