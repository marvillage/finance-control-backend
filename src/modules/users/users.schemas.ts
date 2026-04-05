import { Type } from "@sinclair/typebox";
import { RoleSchema, UserStatusSchema } from "../../lib/api-schemas.js";

export const UserSchema = Type.Object({
  id: Type.String(),
  name: Type.String(),
  email: Type.String(),
  role: RoleSchema,
  status: UserStatusSchema,
  createdAt: Type.String(),
  updatedAt: Type.String(),
});

export const CreateUserBodySchema = Type.Object({
  name: Type.String({ minLength: 2, maxLength: 80 }),
  email: Type.String({ format: "email", maxLength: 120 }),
  password: Type.String({ minLength: 8, maxLength: 128 }),
  role: RoleSchema,
  status: Type.Optional(UserStatusSchema),
});

export const UpdateUserBodySchema = Type.Partial(
  Type.Object({
    name: Type.String({ minLength: 2, maxLength: 80 }),
    email: Type.String({ format: "email", maxLength: 120 }),
    password: Type.String({ minLength: 8, maxLength: 128 }),
    role: RoleSchema,
    status: UserStatusSchema,
  }),
);

