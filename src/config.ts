import path from "node:path";
import dotenv from "dotenv";

dotenv.config();

const parseNumber = (value: string | undefined, fallback: number) => {
  const parsed = Number(value);

  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const defaultDatabasePath =
  process.env.NODE_ENV === "test"
    ? ":memory:"
    : path.join(process.cwd(), "data", "finance.db");

export const config = {
  appName: "BlueLedger Finance Backend",
  host: process.env.HOST ?? "0.0.0.0",
  port: parseNumber(process.env.PORT, 3000),
  jwtSecret: process.env.JWT_SECRET ?? "change-me-for-real-use",
  databasePath: process.env.DATABASE_PATH ?? defaultDatabasePath,
  seedDemoData: process.env.SEED_DEMO_DATA !== "false",
};
