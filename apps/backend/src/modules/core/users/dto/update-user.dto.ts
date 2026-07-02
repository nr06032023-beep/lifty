import { IsEnum, IsOptional, IsString, MaxLength, MinLength } from "class-validator";

export enum UpdateUserStatusDto {
  ACTIVE = "ACTIVE",
  INVITED = "INVITED",
  EMAIL_PENDING = "EMAIL_PENDING",
  DISABLED = "DISABLED",
  ARCHIVED = "ARCHIVED"
}

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  firstName?: string;

  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  lastName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  photoUrl?: string;

  @IsOptional()
  @IsEnum(UpdateUserStatusDto)
  status?: UpdateUserStatusDto;
}
