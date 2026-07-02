export type EntityId = string;

export type OrganizationScoped = {
  organizationId: EntityId;
};

export type OperationalState =
  | "pending"
  | "running"
  | "completed"
  | "failed"
  | "cancelled"
  | "retrying"
  | "requires_intervention";
