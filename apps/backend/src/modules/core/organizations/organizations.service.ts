import { ConflictException, Inject, Injectable, NotFoundException } from "@nestjs/common";
import type { Branch, Gym, Membership, Organization, Prisma } from "@prisma/client";

import { AuditService } from "../audit/audit.service.js";
import { PrismaService } from "../../prisma/prisma.service.js";
import type { CreateBranchDto } from "./dto/create-branch.dto.js";
import type { CreateGymDto } from "./dto/create-gym.dto.js";
import type { CreateMembershipDto } from "./dto/create-membership.dto.js";
import type { CreateOrganizationDto } from "./dto/create-organization.dto.js";
import type { UpdateOrganizationDto } from "./dto/update-organization.dto.js";

@Injectable()
export class OrganizationsService {
  constructor(
    @Inject(PrismaService)
    private readonly prisma: PrismaService,
    @Inject(AuditService)
    private readonly audit: AuditService
  ) {}

  async create(input: CreateOrganizationDto): Promise<Organization> {
    const slug = input.slug.toLowerCase();
    const existingOrganization = await this.prisma.organization.findUnique({ where: { slug } });

    if (existingOrganization) {
      throw new ConflictException("An organization with this slug already exists.");
    }

    const organization = await this.prisma.organization.create({
      data: {
        name: input.name,
        slug,
        timezone: input.timezone,
        currency: input.currency.toUpperCase(),
        language: input.language.toLowerCase(),
        logoUrl: input.logoUrl ?? null,
        fiscalName: input.fiscalName ?? null,
        fiscalId: input.fiscalId ?? null,
        fiscalAddress: input.fiscalAddress ?? null
      }
    });

    await this.audit.record({
      organizationId: organization.id,
      action: "organization.created",
      entityType: "Organization",
      entityId: organization.id
    });

    return organization;
  }

  async list(): Promise<Organization[]> {
    return this.prisma.organization.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" }
    });
  }

  async findById(id: string): Promise<Organization> {
    const organization = await this.prisma.organization.findFirst({
      where: { id, deletedAt: null }
    });

    if (!organization) {
      throw new NotFoundException("Organization was not found.");
    }

    return organization;
  }

  async update(id: string, input: UpdateOrganizationDto): Promise<Organization> {
    await this.findById(id);

    const data: Prisma.OrganizationUpdateInput = {};

    if (input.name !== undefined) data.name = input.name;
    if (input.status !== undefined) data.status = input.status;
    if (input.timezone !== undefined) data.timezone = input.timezone;
    if (input.currency !== undefined) data.currency = input.currency.toUpperCase();
    if (input.language !== undefined) data.language = input.language.toLowerCase();
    if (input.logoUrl !== undefined) data.logoUrl = input.logoUrl;
    if (input.fiscalName !== undefined) data.fiscalName = input.fiscalName;
    if (input.fiscalId !== undefined) data.fiscalId = input.fiscalId;
    if (input.fiscalAddress !== undefined) data.fiscalAddress = input.fiscalAddress;

    const organization = await this.prisma.organization.update({
      where: { id },
      data
    });

    await this.audit.record({
      organizationId: organization.id,
      action: "organization.updated",
      entityType: "Organization",
      entityId: organization.id
    });

    return organization;
  }

  async activate(id: string): Promise<Organization> {
    await this.findById(id);

    const organization = await this.prisma.organization.update({
      where: { id },
      data: { status: "ACTIVE" }
    });

    await this.audit.record({
      organizationId: organization.id,
      action: "organization.activated",
      entityType: "Organization",
      entityId: organization.id
    });

    return organization;
  }

  async deactivate(id: string): Promise<Organization> {
    await this.findById(id);

    const organization = await this.prisma.organization.update({
      where: { id },
      data: { status: "INACTIVE" }
    });

    await this.audit.record({
      organizationId: organization.id,
      action: "organization.deactivated",
      entityType: "Organization",
      entityId: organization.id
    });

    return organization;
  }

  async remove(id: string): Promise<Organization> {
    await this.findById(id);

    const organization = await this.prisma.organization.update({
      where: { id },
      data: { deletedAt: new Date(), status: "ARCHIVED" }
    });

    await this.audit.record({
      organizationId: organization.id,
      action: "organization.deleted",
      entityType: "Organization",
      entityId: organization.id
    });

    return organization;
  }

  async createBranch(organizationId: string, input: CreateBranchDto): Promise<Branch> {
    await this.findById(organizationId);

    return this.prisma.branch.create({
      data: {
        organizationId,
        name: input.name,
        address: input.address ?? null,
        timezone: input.timezone ?? null
      }
    });
  }

  async listBranches(organizationId: string): Promise<Branch[]> {
    await this.findById(organizationId);

    return this.prisma.branch.findMany({
      where: { organizationId, deletedAt: null },
      orderBy: { createdAt: "desc" }
    });
  }

  async createGym(organizationId: string, input: CreateGymDto): Promise<Gym> {
    await this.findById(organizationId);

    if (input.branchId) {
      const branch = await this.prisma.branch.findFirst({
        where: { id: input.branchId, organizationId },
        select: { id: true }
      });

      if (!branch) {
        throw new NotFoundException("Branch was not found inside this organization.");
      }
    }

    return this.prisma.gym.create({
      data: {
        organizationId,
        branchId: input.branchId ?? null,
        name: input.name,
        address: input.address ?? null
      }
    });
  }

  async listGyms(organizationId: string): Promise<Gym[]> {
    await this.findById(organizationId);

    return this.prisma.gym.findMany({
      where: { organizationId, deletedAt: null },
      orderBy: { createdAt: "desc" }
    });
  }

  async addMembership(organizationId: string, input: CreateMembershipDto): Promise<Membership> {
    await this.findById(organizationId);
    await this.ensureUserExists(input.userId);

    const existingMembership = await this.prisma.membership.findUnique({
      where: {
        organizationId_userId: {
          organizationId,
          userId: input.userId
        }
      }
    });

    if (existingMembership) {
      throw new ConflictException("User already belongs to this organization.");
    }

    return this.prisma.membership.create({
      data: {
        organizationId,
        userId: input.userId,
        role: input.role,
        status: input.status ?? "ACTIVE"
      }
    });
  }

  async listMemberships(organizationId: string): Promise<Membership[]> {
    await this.findById(organizationId);

    return this.prisma.membership.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" }
    });
  }

  private async ensureUserExists(id: string): Promise<void> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true }
    });

    if (!user) {
      throw new NotFoundException("User was not found.");
    }
  }
}
