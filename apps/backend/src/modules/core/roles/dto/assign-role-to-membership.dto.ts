import { IsString } from "class-validator";

export class AssignRoleToMembershipDto {
  @IsString()
  membershipId!: string;
}
