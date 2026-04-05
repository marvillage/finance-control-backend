import { Type } from "@sinclair/typebox";
import {
  EntryTypeSchema,
  IsoDateSchema,
  PaginationSchema,
} from "../../lib/api-schemas.js";

export const RecordSchema = Type.Object({
  id: Type.String(),
  amount: Type.Number({ minimum: 0 }),
  type: EntryTypeSchema,
  category: Type.String(),
  date: IsoDateSchema,
  notes: Type.Union([Type.String(), Type.Null()]),
  createdBy: Type.String(),
  createdAt: Type.String(),
  updatedAt: Type.String(),
  deletedAt: Type.Union([Type.String(), Type.Null()]),
});

export const CreateRecordBodySchema = Type.Object({
  amount: Type.Number({ exclusiveMinimum: 0 }),
  type: EntryTypeSchema,
  category: Type.String({ minLength: 2, maxLength: 80 }),
  date: IsoDateSchema,
  notes: Type.Optional(Type.String({ maxLength: 300 })),
});

export const UpdateRecordBodySchema = Type.Partial(
  Type.Object({
    amount: Type.Number({ exclusiveMinimum: 0 }),
    type: EntryTypeSchema,
    category: Type.String({ minLength: 2, maxLength: 80 }),
    date: IsoDateSchema,
    notes: Type.Union([Type.String({ maxLength: 300 }), Type.Null()]),
  }),
);

export const RecordListQuerySchema = Type.Object({
  page: Type.Optional(Type.Integer({ minimum: 1, default: 1 })),
  pageSize: Type.Optional(Type.Integer({ minimum: 1, maximum: 100, default: 10 })),
  type: Type.Optional(EntryTypeSchema),
  category: Type.Optional(Type.String({ minLength: 1, maxLength: 80 })),
  startDate: Type.Optional(IsoDateSchema),
  endDate: Type.Optional(IsoDateSchema),
  search: Type.Optional(Type.String({ minLength: 1, maxLength: 100 })),
  sort: Type.Optional(
    Type.Union([Type.Literal("date"), Type.Literal("amount"), Type.Literal("createdAt")]),
  ),
  order: Type.Optional(Type.Union([Type.Literal("asc"), Type.Literal("desc")])),
});

export const RecordListResponseSchema = Type.Object({
  items: Type.Array(RecordSchema),
  pagination: PaginationSchema,
});
