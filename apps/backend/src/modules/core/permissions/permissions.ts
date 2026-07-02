export const PermissionCode = {
  OrganizationsRead: "organizations:read",
  OrganizationsWrite: "organizations:write",
  UsersRead: "users:read",
  UsersWrite: "users:write",
  RolesRead: "roles:read",
  RolesWrite: "roles:write",
  DashboardRead: "dashboard:read"
} as const;

export type PermissionCode = (typeof PermissionCode)[keyof typeof PermissionCode];

export const defaultPermissions: Array<{ code: PermissionCode; description: string }> = [
  { code: PermissionCode.OrganizationsRead, description: "Read organization data." },
  { code: PermissionCode.OrganizationsWrite, description: "Create and modify organizations." },
  { code: PermissionCode.UsersRead, description: "Read user data." },
  { code: PermissionCode.UsersWrite, description: "Create and modify users." },
  { code: PermissionCode.RolesRead, description: "Read roles and permissions." },
  { code: PermissionCode.RolesWrite, description: "Create and modify roles." },
  { code: PermissionCode.DashboardRead, description: "Read operational dashboard." }
];
