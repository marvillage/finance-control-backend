import type Database from "better-sqlite3";
import { assertValidDateRange } from "../../lib/date-validation.js";
import { AppError } from "../../lib/errors.js";

interface DateRangeInput {
  startDate?: string;
  endDate?: string;
}

const buildDateRange = (input: DateRangeInput) => {
  assertValidDateRange(input);

  const filters = ["deleted_at IS NULL"];
  const params: unknown[] = [];

  if (input.startDate) {
    filters.push("entry_date >= ?");
    params.push(input.startDate);
  }

  if (input.endDate) {
    filters.push("entry_date <= ?");
    params.push(input.endDate);
  }

  return {
    whereClause: filters.join(" AND "),
    params,
  };
};

export const getSummary = (db: Database.Database, input: DateRangeInput) => {
  const { whereClause, params } = buildDateRange(input);
  const totals = db
    .prepare(`
      SELECT
        COALESCE(SUM(CASE WHEN entry_type = 'income' THEN amount END), 0) AS totalIncome,
        COALESCE(SUM(CASE WHEN entry_type = 'expense' THEN amount END), 0) AS totalExpenses,
        COUNT(*) AS recordCount
      FROM records
      WHERE ${whereClause}
    `)
    .get(...params) as {
      totalIncome: number;
      totalExpenses: number;
      recordCount: number;
    };

  const categoryTotals = db
    .prepare(`
      SELECT category, entry_type AS type, ROUND(SUM(amount), 2) AS total
      FROM records
      WHERE ${whereClause}
      GROUP BY category, entry_type
      ORDER BY total DESC, category ASC
    `)
    .all(...params) as Array<{ category: string; type: string; total: number }>;

  return {
    totalIncome: totals.totalIncome,
    totalExpenses: totals.totalExpenses,
    netBalance: totals.totalIncome - totals.totalExpenses,
    recordCount: totals.recordCount,
    categoryTotals,
  };
};

export const getRecentActivity = (
  db: Database.Database,
  input: DateRangeInput & { limit?: number },
) => {
  const { whereClause, params } = buildDateRange(input);
  const limit = input.limit ?? 5;

  return db
    .prepare(`
      SELECT
        id,
        amount,
        entry_type AS type,
        category,
        entry_date AS date,
        notes,
        created_by AS createdBy,
        created_at AS createdAt
      FROM records
      WHERE ${whereClause}
      ORDER BY entry_date DESC, created_at DESC
      LIMIT ?
    `)
    .all(...params, limit) as Array<{
    id: string;
    amount: number;
    type: string;
    category: string;
    date: string;
    notes: string | null;
    createdBy: string;
    createdAt: string;
  }>;
};

export const getTrend = (
  db: Database.Database,
  input: DateRangeInput & { interval?: "monthly" | "weekly" },
) => {
  const { whereClause, params } = buildDateRange(input);
  const interval = input.interval ?? "monthly";

  if (interval !== "monthly" && interval !== "weekly") {
    throw new AppError(400, "INVALID_INTERVAL", "Trend interval must be monthly or weekly");
  }

  const bucketExpression =
    interval === "weekly"
      ? "strftime('%Y-W%W', entry_date)"
      : "substr(entry_date, 1, 7)";

  const rows = db
    .prepare(`
      SELECT
        ${bucketExpression} AS bucket,
        ROUND(COALESCE(SUM(CASE WHEN entry_type = 'income' THEN amount END), 0), 2) AS income,
        ROUND(COALESCE(SUM(CASE WHEN entry_type = 'expense' THEN amount END), 0), 2) AS expenses
      FROM records
      WHERE ${whereClause}
      GROUP BY bucket
      ORDER BY bucket ASC
    `)
    .all(...params) as Array<{ bucket: string; income: number; expenses: number }>;

  return rows.map((row) => ({
      ...row,
      net: Number(row.income) - Number(row.expenses),
    }));
};
