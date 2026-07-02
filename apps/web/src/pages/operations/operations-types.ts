export type Student = {
  id: string;
  firstName: string;
  lastName: string;
  email?: string | null;
  phone?: string | null;
  status: string;
};

export type Trainer = Student & {
  specialties?: string | null;
};

export type Plan = {
  id: string;
  name: string;
  priceCents: number;
  currency: string;
  durationDays: number;
  frequency: string;
  status: string;
};

export type StudentMembership = {
  id: string;
  status: string;
  expiresAt: string;
  student: Student;
  plan: Plan;
};

export type Attendance = {
  id: string;
  method: string;
  occurredAt: string;
  student: Student;
};

export type NotificationItem = {
  id: string;
  title: string;
  message: string;
  status: string;
};
