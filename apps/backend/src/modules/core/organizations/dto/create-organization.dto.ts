import { IsOptional, IsString, Matches, MaxLength, MinLength } from "class-validator";

export class CreateOrganizationDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(80)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  slug!: string;

  @IsString()
  @MaxLength(80)
  timezone!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(3)
  currency!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(8)
  language!: string;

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
