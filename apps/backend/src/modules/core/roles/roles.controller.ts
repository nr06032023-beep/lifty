import { Body, Controller, Delete, Get, Inject, Param, Patch, Post, Query } from "@nestjs/common";

import { AssignPermissionDto } from "./dto/assign-permission.dto.js";
import { AssignRoleToMembershipDto } from "./dto/assign-role-to-membership.dto.js";
import { CreateRoleDto } from "./dto/create-role.dto.js";
import { UpdateRoleDto } from "./dto/update-role.dto.js";
import { RolesService } from "./roles.service.js";

@Controller("core")
export class RolesController {
  constructor(@Inject(RolesService) private readonly roles: RolesService) {}

  @Get("permissions")
  listPermissions() {
    return this.roles.listPermissions();
  }

  @Post("roles")
  create(@Body() input: CreateRoleDto) {
    return this.roles.create(input);
  }

  @Get("roles")
  list(@Query("organizationId") organizationId?: string) {
    return this.roles.list(organizationId);
  }

  @Get("roles/:id")
  findById(@Param("id") id: string) {
    return this.roles.findById(id);
  }

  @Patch("roles/:id")
  update(@Param("id") id: string, @Body() input: UpdateRoleDto) {
    return this.roles.update(id, input);
  }

  @Delete("roles/:id")
  remove(@Param("id") id: string) {
    return this.roles.remove(id);
  }

  @Post("roles/:id/permissions")
  assignPermission(@Param("id") id: string, @Body() input: AssignPermissionDto) {
    return this.roles.assignPermission(id, input);
  }

  @Post("roles/:id/memberships")
  assignToMembership(@Param("id") id: string, @Body() input: AssignRoleToMembershipDto) {
    return this.roles.assignToMembership(id, input);
  }
}
