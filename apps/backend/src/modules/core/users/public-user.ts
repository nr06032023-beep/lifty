import type { MembershipRole, User } from "@prisma/client";

export type AccountType = "SUPER_ADMIN" | "ADMIN" | "TRAINER" | "STUDENT";

export type PublicMembership = {
  id: string;
  organizationId: string;
  role: MembershipRole;
  status: string;
};

export type PublicPersonProfile = {
  id: string;
  organizationId: string;
  firstName: string;
  lastName: string;
  email: string | null;
  status: string;
};

export type PublicUser = Omit<User, "passwordHash"> & {
  accountType: AccountType;
  memberships: PublicMembership[];
  studentProfile: PublicPersonProfile | null;
  trainerProfile: PublicPersonProfile | null;
};

type UserWithAccess = User & {
  memberships?: PublicMembership[];
  studentProfiles?: PublicPersonProfile[];
  trainerProfiles?: PublicPersonProfile[];
};

export function toPublicUser(user: UserWithAccess): PublicUser {
  const { passwordHash, memberships, studentProfiles, trainerProfiles, ...publicUser } = user;

  void passwordHash;

  const activeMemberships = (memberships ?? []).filter(
    (membership) => membership.status === "ACTIVE"
  );
  const studentProfile = studentProfiles?.at(0) ?? null;
  const trainerProfile = trainerProfiles?.at(0) ?? null;

  return {
    ...publicUser,
    accountType: resolveAccountType(user, activeMemberships, studentProfile, trainerProfile),
    memberships: activeMemberships,
    studentProfile,
    trainerProfile
  };
}

function resolveAccountType(
  user: User,
  memberships: PublicMembership[],
  studentProfile: PublicPersonProfile | null,
  trainerProfile: PublicPersonProfile | null
): AccountType {
  if (user.systemRole === "SUPER_ADMIN") return "SUPER_ADMIN";
  if (memberships.some((membership) => membership.role === "TRAINER") || trainerProfile) {
    return "TRAINER";
  }
  if (memberships.some((membership) => membership.role === "STUDENT") || studentProfile) {
    return "STUDENT";
  }

  return "ADMIN";
}
