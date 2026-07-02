import { IsBoolean, IsEmail, IsInt, IsOptional, IsString, Min } from "class-validator";

export class LaunchSubscriptionDto {
  @IsString() organizationId!: string;
  @IsString() planName!: string;
  @IsString() status!: string;
  @IsString() paymentStatus!: string;
  @IsOptional() @IsString() supportNotes?: string;
}

export class SubscriptionPaymentDto {
  @IsString() subscriptionId!: string;
  @IsInt() @Min(0) amountCents!: number;
  @IsString() currency!: string;
  @IsString() status!: string;
  @IsOptional() @IsString() reference?: string;
  @IsOptional() @IsString() paidAt?: string;
}

export class OnboardingProgressDto {
  @IsString() organizationId!: string;
  @IsOptional() @IsString() status?: string;
  @IsOptional() @IsBoolean() welcomeCompleted?: boolean;
  @IsOptional() @IsBoolean() adminCreated?: boolean;
  @IsOptional() @IsBoolean() gymConfigured?: boolean;
  @IsOptional() @IsBoolean() trainersInvited?: boolean;
  @IsOptional() @IsBoolean() employeesInvited?: boolean;
  @IsOptional() @IsBoolean() recommendedSetupCompleted?: boolean;
  @IsOptional() @IsString() notes?: string;
}

export class HelpArticleDto {
  @IsString() role!: string;
  @IsString() category!: string;
  @IsString() title!: string;
  @IsString() content!: string;
  @IsOptional() @IsString() videoUrl?: string;
  @IsOptional() @IsBoolean() published?: boolean;
}

export class ReleaseNoteDto {
  @IsString() version!: string;
  @IsString() title!: string;
  @IsString() notes!: string;
  @IsOptional() @IsBoolean() published?: boolean;
}

export class ProductionValidationDto {
  @IsString() area!: string;
  @IsString() name!: string;
  @IsString() status!: string;
  @IsString() severity!: string;
  @IsOptional() @IsString() notes?: string;
}

export class CommercialContactDto {
  @IsString() gymName!: string;
  @IsString() contactName!: string;
  @IsEmail() email!: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsString() message?: string;
}
