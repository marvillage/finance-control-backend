import { randomUUID } from "node:crypto";
import type Database from "better-sqlite3";
import type { Static } from "@sinclair/typebox";
import type { FinancialRecord } from "../../lib/contracts.js";
import { assertValidDateRange, assertValidIsoDate } from "../../lib/date-validation.js";
import { AppError } from "../../lib/errors.js";
import type { RecordRow } from "../../db/database.js";
import type {
  CreateRecordBodySchema,
  RecordListQuerySchema,
  UpdateRecordBodySchema,
} from "./records.schemas.js";

type CreateRecordInput = Static<typeof CreateRecordBodySchema>;
type UpdateRecordInput = Static<typeof UpdateRecordBodySchema>;
type RecordListInput = Static<typeof RecordListQuerySchema>;

const mapRecord = (row: RecordRow): FinancialRecord => ({
  id: row.id,
  amount: row.amount,
  type: row.entry_type,
  category: row.category,
  date: row.entry_date,
  notes: row.notes,
  createdBy: row.created_by,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
  deletedAt: row.deleted_at,
});

const getRecordRowById = (db: Database.Database, recordId: string) =>
  (db
    .prepare("SELECT * FROM records WHERE id = ? AND deleted_at IS NULL")
    .get(recordId) as RecordRow | undefined) ?? null;

export const getRecordById = (db: Database.Database, recordId: string) => {
  const record = getRecordRowById(db, recordId);

  if (!record) {
    throw new AppError(404, "RECORD_NOT_FOUND", "Financial record not found");
  }

  return mapRecord(record);
};

export const createRecord = (
  db: Database.Database,
  createdBy: string,
  input: CreateRecordInput,
) => {
  assertValidIsoDate(input.date, "date");

  const timestamp = new Date().toISOString();
  const recordId = randomUUID();

  db.prepare(`
    INSERT INTO records (
      id, amount, entry_type, category, entry_date, notes, created_by, created_at, updated_at, deleted_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)
  `).run(
    recordId,
    input.amount,
    input.type,
    input.category.trim(),
    input.date,
    input.notes?.trim() || null,
    createdBy,
    timestamp,
    timestamp,
  );

  return getRecordById(db, recordId);
};

export const listRecords = (db: Database.Database, input: RecordListInput) => {
  assertValidDateRange({
    startDate: input.startDate,
    endDate: input.endDate,
  });

  const filters = ["deleted_at IS NULL"];
  const params: unknown[] = [];

  if (input.type) {
    filters.push("entry_type = ?");
    params.push(input.type);
  }

  if (input.category) {
    filters.push("category = ?");
    params.push(input.category.trim());
  }

  if (input.startDate) {
    filters.push("entry_date >= ?");
    params.push(input.startDate);
  }

  if (input.endDate) {
    filters.push("entry_date <= ?");
    params.push(input.endDate);
  }

  if (input.search) {
    filters.push("(category LIKE ? OR COALESCE(notes, '') LIKE ?)");
    const searchTerm = `%${input.search.trim()}%`;
    params.push(searchTerm, searchTerm);
  }

  const page = input.page ?? 1;
  const pageSize = input.pageSize ?? 10;
  const offset = (page - 1) * pageSize;
  const sortColumn =
    input.sort === "amount"
      ? "amount"
      : input.sort === "createdAt"
        ? "created_at"
        : "entry_date";
  const sortDirection = input.order === "asc" ? "ASC" : "DESC";
  const whereClause = filters.join(" AND ");

  const rows = db
    .prepare(`
      SELECT * FROM records
      WHERE ${whereClause}
      ORDER BY ${sortColumn} ${sortDirection}, created_at DESC
      LIMIT ? OFFSET ?
    `)
    .all(...params, pageSize, offset) as RecordRow[];

  const totalResult = db
    .prepare(`SELECT COUNT(*) AS count FROM records WHERE ${whereClause}`)
    .get(...params) as { count: number };

  return {
    items: rows.map(mapRecord),
    pagination: {
      page,
      pageSize,
      total: totalResult.count,
      totalPages: Math.ceil(totalResult.count / pageSize),
    },
  };
};

export const updateRecord = (
  db: Database.Database,
  recordId: string,
  input: UpdateRecordInput,
) => {
  const existingRecord = getRecordRowById(db, recordId);

  if (!existingRecord) {
    throw new AppError(404, "RECORD_NOT_FOUND", "Financial record not found");
  }

  if (Object.keys(input).length === 0) {
    throw new AppError(400, "EMPTY_UPDATE", "At least one field is required");
  }

  if (input.date !== undefined) {
    assertValidIsoDate(input.date, "date");
  }

  const fields: string[] = [];
  const values: unknown[] = [];

  if (input.amount !== undefined) {
    fields.push("amount = ?");
    values.push(input.amount);
  }

  if (input.type !== undefined) {
    fields.push("entry_type = ?");
    values.push(input.type);
  }

  if (input.category !== undefined) {
    fields.push("category = ?");
    values.push(input.category.trim());
  }

  if (input.date !== undefined) {
    fields.push("entry_date = ?");
    values.push(input.date);
  }

  if (input.notes !== undefined) {
    fields.push("notes = ?");
    values.push(input.notes?.trim() || null);
  }

  fields.push("updated_at = ?");
  values.push(new Date().toISOString(), recordId);

  db.prepare(`UPDATE records SET ${fields.join(", ")} WHERE id = ?`).run(...values);

  return getRecordById(db, recordId);
};

export const deleteRecord = (db: Database.Database, recordId: string) => {
  const existingRecord = getRecordRowById(db, recordId);

  if (!existingRecord) {
    throw new AppError(404, "RECORD_NOT_FOUND", "Financial record not found");
  }

  const timestamp = new Date().toISOString();
  db.prepare("UPDATE records SET deleted_at = ?, updated_at = ? WHERE id = ?").run(
    timestamp,
    timestamp,
    recordId,
  );
};
