import { Type } from "@sinclair/typebox";

export const RoleSchema = Type.Union(
  [Type.Literal("viewer"), Type.Literal("analyst"), Type.Literal("admin")],
  { description: "User role within the finance system" },
);

export const UserStatusSchema = Type.Union(
  [Type.Literal("active"), Type.Literal("inactive")],
  { description: "Whether the account may access the system" },
);

export const EntryTypeSchema = Type.Union(
  [Type.Literal("income"), Type.Literal("expense")],
  { description: "Financial entry classification" },
);

export const IsoDateSchema = Type.String({
  pattern: "^\\d{4}-\\d{2}-\\d{2}$",
  description: "Date in YYYY-MM-DD format",
});

export const ErrorResponseSchema = Type.Object({
  error: Type.Object({
    code: Type.String(),
    message: Type.String(),
    details: Type.Optional(Type.Any()),
  }),
});

export const PaginationSchema = Type.Object({
  page: Type.Integer({ minimum: 1 }),
  pageSize: Type.Integer({ minimum: 1 }),
  total: Type.Integer({ minimum: 0 }),
  totalPages: Type.Integer({ minimum: 0 }),
});

