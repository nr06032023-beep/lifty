import { ConflictException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import type { Permission, Role } from "@prisma/client";

import { AuditService } from "../audit/audit.service.js";
import { defaultPermissions } from "../permissions/permissions.js";
import { PrismaService } from "../../prisma/prisma.service.js";
import type { AssignPermissionDto } from "./dto/assign-permission.dto.js";
import type { AssignRoleToMembershipDto } from "./dto/assign-role-to-membership.dto.js";
import type { CreateRoleDto } from "./dto/create-role.dto.js";
import type { UpdateRoleDto } from "./dto/update-role.dto.js";

@Injectable()
export class RolesService {
  constructor(
    @Inject(PrismaService)
    private readonly prisma: PrismaService,
    @Inject(AuditService)
    private readonly audit: AuditService
  ) {}

  async listPermissions(): Promise<Permission[]> {
    await this.ensureDefaultPermissions();

    return this.prisma.permission.findMany({
      orderBy: { code: "asc" }
    });
  }

  async create(input: CreateRoleDto): Promise<Role> {
    const existingRole = await this.prisma.role.findFirst({
      where: {
        organizationId: input.organizationId ?? null,
        name: input.name,
        deletedAt: null
      }
    });

    if (existingRole) {
      throw new ConflictException("A role with this name already exists.");
    }

    const role = await this.prisma.role.create({
      data: {
        organizationId: input.organizationId ?? null,
        name: input.name,
        description: input.description ?? null
      }
    });

    await this.audit.record({
      organizationId: role.organizationId,
      action: "role.created",
      entityType: "Role",
      entityId: role.id
    });

    return role;
  }

  async list(organizationId?: string): Promise<Role[]> {
    const where = organizationId ? { organizationId, deletedAt: null } : { deletedAt: null };

    return this.prisma.role.findMany({
      where,
      include: {
        permissions: {
          include: { permission: true }
        }
      },
      orderBy: { createdAt: "desc" }
    });
  }

  async findById(id: string): Promise<Role> {
    const role = await this.prisma.role.findFirst({
      where: { id, deletedAt: null },
      include: {
        permissions: {
          include: { permission: true }
        }
      }
    });

    if (!role) {
      throw new NotFoundException("Role was not found.");
    }

    return role;
  }

  async update(id: string, input: UpdateRoleDto): Promise<Role> {
    await this.findById(id);

    const role = await this.prisma.role.update({
      where: { id },
      data: input
    });

    await this.audit.record({
      organizationId: role.organizationId,
      action: "role.updated",
      entityType: "Role",
      entityId: role.id
    });

    return role;
  }

  async remove(id: string): Promise<Role> {
    await this.findById(id);

    const role = await this.prisma.role.update({
      where: { id },
      data: { deletedAt: new Date() }
    });

    await this.audit.record({
      organizationId: role.organizationId,
      action: "role.deleted",
      entityType: "Role",
      entityId: role.id
    });

    return role;
  }

  async assignPermission(id: string, input: AssignPermissionDto) {
    await this.findById(id);

    return this.prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: id,
          permissionId: input.permissionId
        }
      },
      create: {
        roleId: id,
        permissionId: input.permissionId
      },
      update: {}
    });
  }

  async assignToMembership(id: string, input: AssignRoleToMembershipDto) {
    const role = await this.findById(id);
    const membership = await this.prisma.membership.findUnique({
      where: { id: input.membershipId }
    });

    if (!membership || membership.organizationId !== role.organizationId) {
      throw new NotFoundException("Membership was not found inside this role organization.");
    }

    return this.prisma.membership.update({
      where: { id: membership.id },
      data: { roleId: role.id }
    });
  }

  private async ensureDefaultPermissions(): Promise<void> {
    for (const permission of defaultPermissions) {
      await this.prisma.permission.upsert({
        where: { code: permission.code },
        create: permission,
        update: { description: permission.description }
      });
    }
  }
}
