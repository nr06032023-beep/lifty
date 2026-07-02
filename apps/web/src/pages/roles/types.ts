export type Permission = {
  id: string;
  code: string;
  description: string;
};

export type Role = {
  id: string;
  organizationId?: string | null;
  name: string;
  description?: string | null;
  permissions?: Array<{ permission: Permission }>;
};
