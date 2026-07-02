import { SetMetadata } from "@nestjs/common";

import type { PermissionCode } from "../permissions/permissions.js";

export const permissionsMetadataKey = "lifty.permissions";

export function RequirePermissions(...permissions: PermissionCode[]) {
  return SetMetadata(permissionsMetadataKey, permissions);
}
