import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
  UnauthorizedException
} from "@nestjs/common";
import type { Request } from "express";

import { PrismaService } from "../../prisma/prisma.service.js";
import type { AuthenticatedRequest } from "./authenticated-request.js";

/**
 * Verifica que el usuario autenticado tenga membresía activa en la organización
 * indicada por el request (query, body o route param).
 *
 * SUPER_ADMIN omite la verificación y tiene acceso total.
 * Si el request no incluye organizationId, el guard deja pasar (algunos endpoints
 * son globales y no pertenecen a ninguna organización específica).
 */
@Injectable()
export class OrganizationGuard implements CanActivate {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest & Request>();
    const user = request.user;

    if (!user) {
      throw new UnauthorizedException("Authentication required.");
    }

    // SUPER_ADMIN tiene acceso total sin restricción de organización.
    if (user.systemRole === "SUPER_ADMIN") {
      return true;
    }

    const organizationId = this.resolveOrganizationId(request);

    // Si el endpoint no lleva organizationId, no aplica restricción.
    if (!organizationId) {
      return true;
    }

    const membership = await this.prisma.membership.findFirst({
      where: {
        organizationId,
        userId: user.id,
        status: "ACTIVE"
      },
      select: { id: true }
    });

    if (!membership) {
      throw new ForbiddenException("You do not have access to this organization.");
    }

    return true;
  }

  private resolveOrganizationId(request: Request): string | undefined {
    // 1. Query string: ?organizationId=xxx
    const fromQuery = request.query["organizationId"];
    if (typeof fromQuery === "string" && fromQuery.length > 0) {
      return fromQuery;
    }

    // 2. Request body: { organizationId: "xxx", ... }
    const body = request.body as Record<string, unknown> | undefined;
    if (body && typeof body["organizationId"] === "string" && body["organizationId"].length > 0) {
      return body["organizationId"];
    }

    // 3. Route param: /:organizationId
    const fromParam = request.params["organizationId"];
    if (typeof fromParam === "string" && fromParam.length > 0) {
      return fromParam;
    }

    return undefined;
  }
}
