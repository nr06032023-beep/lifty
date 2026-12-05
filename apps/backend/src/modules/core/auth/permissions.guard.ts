import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";

import { PrismaService } from "../../prisma/prisma.service.js";
import type { AuthenticatedRequest } from "./authenticated-request.js";
import { permissionsMetadataKey } from "./permissions.decorator.js";

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    @Inject(Reflector)
    private readonly reflector: Reflector,
    @Inject(PrismaService)
    private readonly prisma: PrismaService
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(permissionsMetadataKey, [
      context.getHandler(),
      context.getClass()
    ]);

    if (!requiredPermissions?.length) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const user = request.user;

    if (!user) {
      throw new UnauthorizedException("Authenticated user is required.");
    }

    if (user.systemRole === "SUPER_ADMIN") {
      return true;
    }

    const organizationIdHeader = request.headers["x-organization-id"];
    const organizationId = Array.isArray(organizationIdHeader)
      ? organizationIdHeader.at(0)
      : organizationIdHeader;

    if (!organizationId) {
      throw new UnauthorizedException("Organization context is required.");
    }

    const membership = await this.prisma.membership.findFirst({
      where: {
        organizationId,
        userId: user.id,
        status: "ACTIVE"
      },
      include: {
        customRole: {
          include: {
            permissions: {
              include: { permission: true }
            }
          }
        }
      }
    });

    const permissionCodes = new Set(
      membership?.customRole?.permissions.map((item) => item.permission.code) ?? []
    );

    return requiredPermissions.every((permission) => permissionCodes.has(permission));
  }
}
