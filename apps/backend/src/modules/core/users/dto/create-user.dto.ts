import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  IsStrongPassword,
  MaxLength,
  MinLength
} from "class-validator";

export enum CreateUserStatusDto {
  ACTIVE = "ACTIVE",
  EMAIL_PENDING = "EMAIL_PENDING",
  INVITED = "INVITED"
}

export class CreateUserDto {
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  firstName!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(80)
  lastName!: string;

  @IsEmail()
  email!: string;

  @IsStrongPassword({ minLength: 8, minNumbers: 1, minSymbols: 0, minUppercase: 0 })
  password!: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  photoUrl?: string;

  @IsOptional()
  @IsEnum(CreateUserStatusDto)
  status?: CreateUserStatusDto;
}
