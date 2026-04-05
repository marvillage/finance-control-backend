import { randomUUID } from "node:crypto";
import { hashSync } from "bcryptjs";
import type Database from "better-sqlite3";

export const demoCredentials = [
  {
    role: "admin",
    email: "admin@blueledger.local",
    password: "Admin@12345",
  },
  {
    role: "analyst",
    email: "analyst@blueledger.local",
    password: "Analyst@12345",
  },
  {
    role: "viewer",
    email: "viewer@blueledger.local",
    password: "Viewer@12345",
  },
] as const;

const demoUsers = [
  {
    id: "user_admin_demo",
    name: "Avery Admin",
    email: demoCredentials[0].email,
    password: demoCredentials[0].password,
    role: "admin",
    status: "active",
  },
  {
    id: "user_analyst_demo",
    name: "Noah Analyst",
    email: demoCredentials[1].email,
    password: demoCredentials[1].password,
    role: "analyst",
    status: "active",
  },
  {
    id: "user_viewer_demo",
    name: "Mia Viewer",
    email: demoCredentials[2].email,
    password: demoCredentials[2].password,
    role: "viewer",
    status: "active",
  },
] as const;

const demoRecords = [
  {
    amount: 22500,
    entryType: "income",
    category: "Consulting",
    date: "2026-01-04",
    notes: "Quarterly advisory retainer",
  },
  {
    amount: 4400,
    entryType: "expense",
    category: "Cloud Infrastructure",
    date: "2026-01-10",
    notes: "AWS and database hosting",
  },
  {
    amount: 12800,
    entryType: "income",
    category: "Subscriptions",
    date: "2026-02-02",
    notes: "Annual dashboard subscriptions",
  },
  {
    amount: 3200,
    entryType: "expense",
    category: "Payroll",
    date: "2026-02-15",
    notes: "Finance contractor payout",
  },
  {
    amount: 15750,
    entryType: "income",
    category: "Partnerships",
    date: "2026-03-05",
    notes: "Channel program revenue share",
  },
  {
    amount: 1800,
    entryType: "expense",
    category: "Compliance",
    date: "2026-03-13",
    notes: "Annual filing and audit prep",
  },
  {
    amount: 18950,
    entryType: "income",
    category: "Enterprise",
    date: "2026-04-01",
    notes: "New enterprise onboarding package",
  },
  {
    amount: 2600,
    entryType: "expense",
    category: "Operations",
    date: "2026-04-02",
    notes: "Office and hardware refresh",
  },
] as const;

export const seedDemoData = (db: Database.Database) => {
  const existingUserCount = db
    .prepare("SELECT COUNT(*) AS count FROM users")
    .get() as { count: number };

  if (existingUserCount.count > 0) {
    return false;
  }

  const timestamp = new Date().toISOString();

  const seedTransaction = db.transaction(() => {
    const insertUser = db.prepare(`
      INSERT INTO users (id, name, email, password_hash, role, status, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const user of demoUsers) {
      insertUser.run(
        user.id,
        user.name,
        user.email,
        hashSync(user.password, 10),
        user.role,
        user.status,
        timestamp,
        timestamp,
      );
    }

    const insertRecord = db.prepare(`
      INSERT INTO records (
        id, amount, entry_type, category, entry_date, notes, created_by, created_at, updated_at, deleted_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)
    `);

    for (const record of demoRecords) {
      insertRecord.run(
        randomUUID(),
        record.amount,
        record.entryType,
        record.category,
        record.date,
        record.notes,
        demoUsers[0].id,
        timestamp,
        timestamp,
      );
    }
  });

  seedTransaction();
  return true;
};

