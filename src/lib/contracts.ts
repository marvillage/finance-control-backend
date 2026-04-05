import type { EntryType, Role, UserStatus } from "./constants.js";

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: UserStatus;
}

export interface UserProfile extends AuthenticatedUser {
  createdAt: string;
  updatedAt: string;
}

export interface FinancialRecord {
  id: string;
  amount: number;
  type: EntryType;
  category: string;
  date: string;
  notes: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

