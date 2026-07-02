import { IsOptional, IsString, MaxLength, MinLength } from "class-validator";

export class CreateGymDto {
  @IsOptional()
  @IsString()
  branchId?: string;

  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(240)
  address?: string;
}
