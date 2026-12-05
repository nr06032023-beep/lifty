import { ForbiddenException } from "@nestjs/common";

import type { PublicUser } from "../users/public-user.js";

export type StudentScope = {
  studentId?: string | undefined;
  organizationId?: string | undefined;
};

/**
 * Restringe el acceso de cuentas STUDENT a sus propios datos.
 *
 * Para staff devuelve los parámetros tal como llegaron. Para un alumno fuerza
 * su propio studentId/organizationId y rechaza cualquier intento de pedir
 * datos de otro alumno u otra organización.
 */
export function resolveStudentScope(
  user: PublicUser | undefined,
  requestedStudentId?: string,
  requestedOrganizationId?: string
): StudentScope {
  if (!user || user.accountType !== "STUDENT") {
    return { studentId: requestedStudentId, organizationId: requestedOrganizationId };
  }

  const profile = user.studentProfile;
  if (!profile) {
    throw new ForbiddenException("Student profile not found for this account.");
  }
  if (requestedStudentId && requestedStudentId !== profile.id) {
    throw new ForbiddenException("Students can only access their own data.");
  }
  if (requestedOrganizationId && requestedOrganizationId !== profile.organizationId) {
    throw new ForbiddenException("Students can only access their own organization.");
  }

  return { studentId: profile.id, organizationId: profile.organizationId };
}

/** Bloquea acciones reservadas al staff (crear rutinas, asignar, editar catálogo, etc.). */
export function assertStaff(user: PublicUser | undefined): void {
  if (user?.accountType === "STUDENT") {
    throw new ForbiddenException("This action is restricted to staff members.");
  }
}
