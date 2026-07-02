import { IsEnum, IsOptional, IsString, MaxLength, MinLength } from "class-validator";

export enum UpdateOrganizationStatusDto {
  ACTIVE = "ACTIVE",
  INACTIVE = "INACTIVE",
  SUSPENDED = "SUSPENDED",
  ARCHIVED = "ARCHIVED"
}

export class UpdateOrganizationDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name?: string;

  @IsOptional()
  @IsEnum(UpdateOrganizationStatusDto)
  status?: UpdateOrganizationStatusDto;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  timezone?: string;

  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(3)
  currency?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(8)
  language?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  logoUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  fiscalName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  fiscalId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(240)
  fiscalAddress?: string;
}
