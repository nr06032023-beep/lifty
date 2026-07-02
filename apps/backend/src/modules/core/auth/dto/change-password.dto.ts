import { IsString, IsStrongPassword } from "class-validator";

export class ChangePasswordDto {
  @IsString()
  resetToken!: string;

  @IsStrongPassword({ minLength: 8, minNumbers: 1, minSymbols: 0, minUppercase: 0 })
  newPassword!: string;
}
