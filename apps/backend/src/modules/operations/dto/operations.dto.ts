import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsISO8601,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength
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

  @IsOptional()
  @IsBoolean()
  createAccess?: boolean;

  @IsOptional()
  @IsString()
  @MinLength(8)
  accessPassword?: string;
}

export class UpdateStudentDto extends CreateStudentDto {}

export class StudentAccessDto {
  @IsString()
  organizationId!: string;

  @IsString()
  @MinLength(8)
  password!: string;
}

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

export enum ScheduleEventTypeDto {
  GROUP_CLASS = "GROUP_CLASS",
  PERSONAL_TRAINING = "PERSONAL_TRAINING",
  PHYSICAL_ASSESSMENT = "PHYSICAL_ASSESSMENT",
  BLOCKED_TIME = "BLOCKED_TIME"
}

export class ScheduleEventDto {
  @IsString()
  organizationId!: string;

  @IsOptional()
  @IsString()
  trainerId?: string;

  @IsOptional()
  @IsString()
  branchId?: string;

  @IsEnum(ScheduleEventTypeDto)
  type!: ScheduleEventTypeDto;

  @IsString()
  title!: string;

  @IsOptional()
  @IsInt()
  capacity?: number;

  @IsISO8601()
  startsAt!: string;

  @IsISO8601()
  endsAt!: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class UpdateScheduleEventDto {
  @IsString()
  organizationId!: string;

  @IsOptional()
  @IsString()
  trainerId?: string;

  @IsOptional()
  @IsEnum(ScheduleEventTypeDto)
  type?: ScheduleEventTypeDto;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsInt()
  capacity?: number;

  @IsOptional()
  @IsISO8601()
  startsAt?: string;

  @IsOptional()
  @IsISO8601()
  endsAt?: string;

  @IsOptional()
  @IsString()
  notes?: string;

  @IsOptional()
  @IsString()
  status?: string;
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
