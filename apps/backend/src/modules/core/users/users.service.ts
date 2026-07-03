import { ConflictException, Inject, Injectable, NotFoundException } from "@nestjs/common";

import { hashPassword } from "../auth/auth-tokens.js";
import { AuditService } from "../audit/audit.service.js";
import { PrismaService } from "../../prisma/prisma.service.js";
import type { CreateUserDto } from "./dto/create-user.dto.js";
import type { UpdateUserDto } from "./dto/update-user.dto.js";
import { type PublicUser, toPublicUser } from "./public-user.js";

@Injectable()
export class UsersService {
  constructor(
    @Inject(PrismaService)
    private readonly prisma: PrismaService,
    @Inject(AuditService)
    private readonly audit: AuditService
  ) {}

  async create(input: CreateUserDto): Promise<PublicUser> {
    const email = input.email.toLowerCase();
    const existingUser = await this.prisma.user.findUnique({ where: { email } });

    if (existingUser) {
      throw new ConflictException("A user with this email already exists.");
    }

    const user = await this.prisma.user.create({
      data: {
        firstName: input.firstName,
        lastName: input.lastName,
        email,
        passwordHash: await hashPassword(input.password),
        phone: input.phone ?? null,
        photoUrl: input.photoUrl ?? null,
        status: input.status ?? "EMAIL_PENDING"
      }
    });

    await this.audit.record({
      action: "user.created",
      entityType: "User",
      entityId: user.id
    });

    return toPublicUser(user);
  }

  async list(): Promise<PublicUser[]> {
    const users = await this.prisma.user.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: "desc" }
    });

    return users.map(toPublicUser);
  }

  async findById(id: string): Promise<PublicUser> {
    return toPublicUser(await this.findInternalById(id));
  }

  async update(id: string, input: UpdateUserDto): Promise<PublicUser> {
    await this.findInternalById(id);

    const user = await this.prisma.user.update({
      where: { id },
      data: input
    });

    await this.audit.record({
      action: "user.updated",
      entityType: "User",
      entityId: user.id
    });

    return toPublicUser(user);
  }

  async remove(id: string): Promise<PublicUser> {
    await this.findInternalById(id);

    const user = await this.prisma.user.update({
      where: { id },
      data: { deletedAt: new Date(), status: "ARCHIVED" }
    });

    await this.audit.record({
      action: "user.deleted",
      entityType: "User",
      entityId: user.id
    });

    return toPublicUser(user);
  }

  private async findInternalById(id: string) {
    const user = await this.prisma.user.findFirst({ where: { id, deletedAt: null } });

    if (!user) {
      throw new NotFoundException("User was not found.");
    }

    return user;
  }
}
