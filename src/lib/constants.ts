export const roles = ["viewer", "analyst", "admin"] as const;
export const userStatuses = ["active", "inactive"] as const;
export const entryTypes = ["income", "expense"] as const;

export type Role = (typeof roles)[number];
export type UserStatus = (typeof userStatuses)[number];
export type EntryType = (typeof entryTypes)[number];

