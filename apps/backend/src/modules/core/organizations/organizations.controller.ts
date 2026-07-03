import { Body, Controller, Delete, Get, Inject, Param, Patch, Post } from "@nestjs/common";

import { CreateBranchDto } from "./dto/create-branch.dto.js";
import { CreateGymDto } from "./dto/create-gym.dto.js";
import { CreateMembershipDto } from "./dto/create-membership.dto.js";
import { CreateOrganizationDto } from "./dto/create-organization.dto.js";
import { UpdateOrganizationDto } from "./dto/update-organization.dto.js";
import { OrganizationsService } from "./organizations.service.js";

@Controller("core/organizations")
export class OrganizationsController {
  constructor(@Inject(OrganizationsService) private readonly organizations: OrganizationsService) {}

  @Post()
  create(@Body() input: CreateOrganizationDto) {
    return this.organizations.create(input);
  }

  @Get()
  list() {
    return this.organizations.list();
  }

  @Get(":id")
  findById(@Param("id") id: string) {
    return this.organizations.findById(id);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() input: UpdateOrganizationDto) {
    return this.organizations.update(id, input);
  }

  @Post(":id/activate")
  activate(@Param("id") id: string) {
    return this.organizations.activate(id);
  }

  @Post(":id/deactivate")
  deactivate(@Param("id") id: string) {
    return this.organizations.deactivate(id);
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.organizations.remove(id);
  }

  @Post(":organizationId/branches")
  createBranch(@Param("organizationId") organizationId: string, @Body() input: CreateBranchDto) {
    return this.organizations.createBranch(organizationId, input);
  }

  @Get(":organizationId/branches")
  listBranches(@Param("organizationId") organizationId: string) {
    return this.organizations.listBranches(organizationId);
  }

  @Post(":organizationId/gyms")
  createGym(@Param("organizationId") organizationId: string, @Body() input: CreateGymDto) {
    return this.organizations.createGym(organizationId, input);
  }

  @Get(":organizationId/gyms")
  listGyms(@Param("organizationId") organizationId: string) {
    return this.organizations.listGyms(organizationId);
  }

  @Post(":organizationId/memberships")
  addMembership(
    @Param("organizationId") organizationId: string,
    @Body() input: CreateMembershipDto
  ) {
    return this.organizations.addMembership(organizationId, input);
  }

  @Get(":organizationId/memberships")
  listMemberships(@Param("organizationId") organizationId: string) {
    return this.organizations.listMemberships(organizationId);
  }
}
