import {
  IsBoolean,
  IsEnum,
  IsISO8601,
  IsInt,
  IsNumber,
  IsOptional,
  IsString
} from "class-validator";

export enum ScheduleEventTypeDto {
  GROUP_CLASS = "GROUP_CLASS",
  PERSONAL_TRAINING = "PERSONAL_TRAINING",
  PHYSICAL_ASSESSMENT = "PHYSICAL_ASSESSMENT",
  BLOCKED_TIME = "BLOCKED_TIME"
}
export enum BookingStatusDto {
  RESERVED = "RESERVED",
  WAITLISTED = "WAITLISTED",
  CONFIRMED = "CONFIRMED",
  CANCELLED = "CANCELLED"
}
export enum FileVisibilityDto {
  STUDENT = "STUDENT",
  INTERNAL = "INTERNAL",
  MEDICAL = "MEDICAL"
}
export enum NotificationChannelDto {
  INTERNAL = "INTERNAL",
  EMAIL = "EMAIL",
  WHATSAPP = "WHATSAPP",
  WEB_PUSH = "WEB_PUSH",
  PWA_PUSH = "PWA_PUSH"
}

export class ScheduleEventDto {
  @IsString() organizationId!: string;
  @IsOptional() @IsString() trainerId?: string;
  @IsOptional() @IsString() branchId?: string;
  @IsEnum(ScheduleEventTypeDto) type!: ScheduleEventTypeDto;
  @IsString() title!: string;
  @IsOptional() @IsInt() capacity?: number;
  @IsISO8601() startsAt!: string;
  @IsISO8601() endsAt!: string;
  @IsOptional() @IsString() notes?: string;
}

export class BookingDto {
  @IsString() organizationId!: string;
  @IsString() scheduleEventId!: string;
  @IsString() studentId!: string;
  @IsOptional() @IsEnum(BookingStatusDto) status?: BookingStatusDto;
}

export class PhysicalAssessmentDto {
  @IsString() organizationId!: string;
  @IsString() studentId!: string;
  @IsOptional() @IsNumber() weight?: number;
  @IsOptional() @IsNumber() height?: number;
  @IsOptional() @IsNumber() bodyFat?: number;
  @IsOptional() @IsNumber() muscleMass?: number;
  @IsOptional() @IsString() circumferences?: string;
  @IsOptional() @IsString() skinfolds?: string;
  @IsOptional() @IsString() observations?: string;
  @IsOptional() @IsString() photoUrl?: string;
}

export class NutritionPlanDto {
  @IsString() organizationId!: string;
  @IsOptional() @IsString() trainerId?: string;
  @IsString() name!: string;
  @IsOptional() @IsString() objective?: string;
  @IsString() content!: string;
}

export class NutritionAssignmentDto {
  @IsString() nutritionPlanId!: string;
  @IsString() studentId!: string;
  @IsOptional() @IsString() notes?: string;
}

export class ManagedFileDto {
  @IsString() organizationId!: string;
  @IsOptional() @IsString() studentId?: string;
  @IsString() name!: string;
  @IsString() fileType!: string;
  @IsString() url!: string;
  @IsEnum(FileVisibilityDto) visibility!: FileVisibilityDto;
}

export class NotificationPreferenceDto {
  @IsString() organizationId!: string;
  @IsEnum(NotificationChannelDto) channel!: NotificationChannelDto;
  @IsBoolean() enabled!: boolean;
  @IsOptional() @IsString() settings?: string;
}

export class AiRequestDto {
  @IsString() organizationId!: string;
  @IsOptional() @IsString() studentId?: string;
  @IsOptional() @IsString() trainerId?: string;
  @IsString() task!: string;
  @IsString() prompt!: string;
}

export class AutomationRuleDto {
  @IsString() organizationId!: string;
  @IsString() name!: string;
  @IsString() trigger!: string;
  @IsString() action!: string;
}

export class PublicApiKeyDto {
  @IsString() organizationId!: string;
  @IsString() name!: string;
  @IsOptional() @IsString() permissions?: string;
}

export class WebhookDto {
  @IsString() organizationId!: string;
  @IsString() url!: string;
  @IsString() events!: string;
}

export class SaasSubscriptionDto {
  @IsString() organizationId!: string;
  @IsString() planName!: string;
  @IsString() status!: string;
  @IsString() paymentStatus!: string;
  @IsOptional() @IsString() supportNotes?: string;
}

export class TechnicalEventDto {
  @IsOptional() @IsString() organizationId?: string;
  @IsString() level!: string;
  @IsString() source!: string;
  @IsString() message!: string;
  @IsOptional() @IsString() metadata?: string;
}
