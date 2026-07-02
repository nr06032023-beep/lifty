import { IsEnum, IsOptional, IsString } from "class-validator";

export enum MembershipRoleDto {
  OWNER = "OWNER",
  ADMIN = "ADMIN",
  TRAINER = "TRAINER",
  RECEPTIONIST = "RECEPTIONIST",
  STUDENT = "STUDENT"
}

export enum CreateMembershipStatusDto {
  ACTIVE = "ACTIVE",
  INVITED = "INVITED"
}

export class CreateMembershipDto {
  @IsString()
  userId!: string;

  @IsEnum(MembershipRoleDto)
  role!: MembershipRoleDto;

  @IsOptional()
  @IsEnum(CreateMembershipStatusDto)
  status?: CreateMembershipStatusDto;
}
