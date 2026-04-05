import { randomUUID } from "node:crypto";
import { compareSync, hashSync } from "bcryptjs";
import type Database from "better-sqlite3";
import type { Static } from "@sinclair/typebox";
import type { AuthenticatedUser, UserProfile } from "../../lib/contracts.js";
import { AppError } from "../../lib/errors.js";
import type { UserRow } from "../../db/database.js";
import type {
  CreateUserBodySchema,
  UpdateUserBodySchema,
} from "./users.schemas.js";

type CreateUserInput = Static<typeof CreateUserBodySchema>;
type UpdateUserInput = Static<typeof UpdateUserBodySchema>;

const mapUser = (row: UserRow): UserProfile => ({
  id: row.id,
  name: row.name,
  email: row.email,
  role: row.role,
  status: row.status,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const normalizeEmail = (email: string) => email.trim().toLowerCase();

const getUserRowById = (db: Database.Database, userId: string) =>
  (db.prepare("SELECT * FROM users WHERE id = ?").get(userId) as UserRow | undefined) ??
  null;

export const getUserById = (db: Database.Database, userId: string) => {
  const user = getUserRowById(db, userId);

  if (!user) {
    throw new AppError(404, "USER_NOT_FOUND", "User not found");
  }

  return mapUser(user);
};

export const getUserIdentityById = (
  db: Database.Database,
  userId: string,
): AuthenticatedUser => {
  const user = getUserRowById(db, userId);

  if (!user) {
    throw new AppError(401, "UNAUTHORIZED", "Authentication token is invalid");
  }

  if (user.status !== "active") {
    throw new AppError(403, "USER_INACTIVE", "User account is inactive");
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
  };
};

export const listUsers = (db: Database.Database) => {
  const rows = db
    .prepare("SELECT * FROM users ORDER BY created_at DESC")
    .all() as UserRow[];

  return rows.map(mapUser);
};

export const createUser = (db: Database.Database, input: CreateUserInput) => {
  const existingUser = db
    .prepare("SELECT id FROM users WHERE email = ?")
    .get(normalizeEmail(input.email)) as { id: string } | undefined;

  if (existingUser) {
    throw new AppError(409, "EMAIL_ALREADY_EXISTS", "Email is already in use");
  }

  const timestamp = new Date().toISOString();
  const userId = randomUUID();

  db.prepare(`
    INSERT INTO users (id, name, email, password_hash, role, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    userId,
    input.name.trim(),
    normalizeEmail(input.email),
    hashSync(input.password, 10),
    input.role,
    input.status ?? "active",
    timestamp,
    timestamp,
  );

  return getUserById(db, userId);
};

const countActiveAdmins = (db: Database.Database) => {
  const result = db
    .prepare(
      "SELECT COUNT(*) AS count FROM users WHERE role = 'admin' AND status = 'active'",
    )
    .get() as { count: number };

  return result.count;
};

export const updateUser = (
  db: Database.Database,
  userId: string,
  input: UpdateUserInput,
) => {
  const existingUser = getUserRowById(db, userId);

  if (!existingUser) {
    throw new AppError(404, "USER_NOT_FOUND", "User not found");
  }

  if (Object.keys(input).length === 0) {
    throw new AppError(400, "EMPTY_UPDATE", "At least one field is required");
  }

  const nextRole = input.role ?? existingUser.role;
  const nextStatus = input.status ?? existingUser.status;
  const removingAdminAccess =
    existingUser.role === "admin" &&
    existingUser.status === "active" &&
    (nextRole !== "admin" || nextStatus !== "active");

  if (removingAdminAccess && countActiveAdmins(db) <= 1) {
    throw new AppError(
      400,
      "LAST_ADMIN_PROTECTION",
      "Cannot demote or deactivate the last active admin",
    );
  }

  if (input.email) {
    const conflict = db
      .prepare("SELECT id FROM users WHERE email = ? AND id != ?")
      .get(normalizeEmail(input.email), userId) as { id: string } | undefined;

    if (conflict) {
      throw new AppError(409, "EMAIL_ALREADY_EXISTS", "Email is already in use");
    }
  }

  const fields: string[] = [];
  const values: unknown[] = [];

  if (input.name !== undefined) {
    fields.push("name = ?");
    values.push(input.name.trim());
  }

  if (input.email !== undefined) {
    fields.push("email = ?");
    values.push(normalizeEmail(input.email));
  }

  if (input.password !== undefined) {
    fields.push("password_hash = ?");
    values.push(hashSync(input.password, 10));
  }

  if (input.role !== undefined) {
    fields.push("role = ?");
    values.push(input.role);
  }

  if (input.status !== undefined) {
    fields.push("status = ?");
    values.push(input.status);
  }

  fields.push("updated_at = ?");
  values.push(new Date().toISOString(), userId);

  db.prepare(`UPDATE users SET ${fields.join(", ")} WHERE id = ?`).run(...values);

  return getUserById(db, userId);
};

export const verifyUserCredentials = (
  db: Database.Database,
  email: string,
  password: string,
) => {
  const user = db
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(normalizeEmail(email)) as UserRow | undefined;

  if (!user || !compareSync(password, user.password_hash)) {
    throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
  }

  if (user.status !== "active") {
    throw new AppError(403, "USER_INACTIVE", "User account is inactive");
  }

  return mapUser(user);
};

