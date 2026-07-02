import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsISO8601,
  IsOptional,
  IsString,
  MaxLength,
  Min
} from "class-validator";

export enum StudentStatusDto {
  ACTIVE = "ACTIVE",
  SUSPENDED = "SUSPENDED",
  DROPPED = "DROPPED",
  ARCHIVED = "ARCHIVED"
}

export enum TrainerStatusDto {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
  ARCHIVED = "ARCHIVED"
}

export enum PlanStatusDto {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
  ARCHIVED = "ARCHIVED"
}

export enum StudentMembershipStatusDto {
  ACTIVE = "ACTIVE",
  EXPIRED = "EXPIRED",
  SUSPENDED = "SUSPENDED",
  CANCELLED = "CANCELLED"
}

export enum AttendanceMethodDto {
  MANUAL = "MANUAL",
  QR = "QR",
  RECEPTION = "RECEPTION"
}

export enum OperationalEventTypeDto {
  STUDENT_CREATED = "STUDENT_CREATED",
  MEMBERSHIP_EXPIRATION = "MEMBERSHIP_EXPIRATION",
  APPOINTMENT = "APPOINTMENT",
  INTERNAL_EVENT = "INTERNAL_EVENT",
  REMINDER = "REMINDER"
}

export class CreateStudentDto {
  @IsString()
  organizationId!: string;

  @IsString()
  firstName!: string;

  @IsString()
  lastName!: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  photoUrl?: string;

  @IsOptional()
  @IsEnum(StudentStatusDto)
  status?: StudentStatusDto;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  notes?: string;
}

export class UpdateStudentDto extends CreateStudentDto {}

export class CreateTrainerDto {
  @IsString()
  organizationId!: string;

  @IsOptional()
  @IsString()
  branchId?: string;

  @IsString()
  firstName!: string;

  @IsString()
  lastName!: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  photoUrl?: string;

  @IsOptional()
  @IsString()
  specialties?: string;

  @IsOptional()
  @IsString()
  bio?: string;

  @IsOptional()
  @IsEnum(TrainerStatusDto)
  status?: TrainerStatusDto;
}

export class UpdateTrainerDto extends CreateTrainerDto {}

export class CreatePlanDto {
  @IsString()
  organizationId!: string;

  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsInt()
  @Min(0)
  priceCents!: number;

  @IsString()
  currency!: string;

  @IsInt()
  @Min(1)
  durationDays!: number;

  @IsString()
  frequency!: string;

  @IsOptional()
  @IsString()
  restrictions?: string;

  @IsOptional()
  @IsBoolean()
  autoRenew?: boolean;

  @IsOptional()
  @IsEnum(PlanStatusDto)
  status?: PlanStatusDto;
}

export class UpdatePlanDto extends CreatePlanDto {}

export class CreateStudentMembershipDto {
  @IsString()
  organizationId!: string;

  @IsString()
  studentId!: string;

  @IsString()
  planId!: string;

  @IsISO8601()
  startsAt!: string;

  @IsISO8601()
  expiresAt!: string;

  @IsOptional()
  @IsString()
  renewedFromId?: string;

  @IsOptional()
  @IsEnum(StudentMembershipStatusDto)
  status?: StudentMembershipStatusDto;
}

export class CreateAttendanceDto {
  @IsString()
  organizationId!: string;

  @IsOptional()
  @IsString()
  branchId?: string;

  @IsString()
  studentId!: string;

  @IsOptional()
  @IsEnum(AttendanceMethodDto)
  method?: AttendanceMethodDto;

  @IsOptional()
  @IsISO8601()
  occurredAt?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class CreateOperationalEventDto {
  @IsString()
  organizationId!: string;

  @IsEnum(OperationalEventTypeDto)
  type!: OperationalEventTypeDto;

  @IsString()
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsISO8601()
  startsAt!: string;

  @IsOptional()
  @IsISO8601()
  endsAt?: string;
}

export class CreateNotificationDto {
  @IsString()
  organizationId!: string;

  @IsString()
  title!: string;

  @IsString()
  message!: string;

  @IsOptional()
  @IsString()
  entityType?: string;

  @IsOptional()
  @IsString()
  entityId?: string;
}

export class UpsertBusinessSettingsDto {
  @IsString()
  organizationId!: string;

  @IsOptional()
  @IsString()
  openingHours?: string;

  @IsOptional()
  @IsString()
  membershipPolicies?: string;

  @IsOptional()
  @IsString()
  attendanceSettings?: string;

  @IsOptional()
  @IsString()
  fiscalData?: string;

  @IsString()
  currency!: string;

  @IsString()
  language!: string;

  @IsOptional()
  @IsString()
  generalPreferences?: string;
}
