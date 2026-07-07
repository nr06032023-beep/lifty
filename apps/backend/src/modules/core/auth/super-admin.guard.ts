import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException
} from "@nestjs/common";

import type { AuthenticatedRequest } from "./authenticated-request.js";

/**
 * Restringe un endpoint exclusivamente a usuarios con systemRole SUPER_ADMIN.
 * A diferencia de OrganizationGuard/PermissionsGuard (que dejan pasar segun
 * membresia/permisos de organizacion), este guard no hace excepciones: solo
 * el super admin de la plataforma puede pasar.
 */
@Injectable()
export class SuperAdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const user = request.user;

    if (!user) {
      throw new UnauthorizedException("Authentication required.");
    }

    if (user.systemRole !== "SUPER_ADMIN") {
      throw new ForbiddenException("Only a super admin can perform this action.");
    }

    return true;
  }
}
