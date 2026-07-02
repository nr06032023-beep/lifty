export type User = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  photoUrl?: string | null;
  status: string;
  systemRole: string;
  lastAccessAt?: string | null;
};
