import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { buildApp } from "../app.js";

describe("BlueLedger finance backend", () => {
  let app: FastifyInstance;

  beforeEach(async () => {
    app = await buildApp({
      databasePath: ":memory:",
      jwtSecret: "test-secret",
      seedData: true,
      logger: false,
    });
  });

  afterEach(async () => {
    await app.close();
  });

  const login = async (email: string, password: string) => {
    const response = await app.inject({
      method: "POST",
      url: "/api/auth/login",
      payload: { email, password },
    });

    expect(response.statusCode).toBe(200);
    return response.json<{ token: string }>().token;
  };

  it("authenticates an admin and exposes the profile route", async () => {
    const token = await login("admin@blueledger.local", "Admin@12345");

    const response = await app.inject({
      method: "GET",
      url: "/api/users/me",
      headers: { authorization: `Bearer ${token}` },
    });

    expect(response.statusCode).toBe(200);
    expect(response.json().role).toBe("admin");
  });

  it("blocks a viewer from creating a financial record", async () => {
    const token = await login("viewer@blueledger.local", "Viewer@12345");

    const response = await app.inject({
      method: "POST",
      url: "/api/records",
      headers: { authorization: `Bearer ${token}` },
      payload: {
        amount: 1200,
        type: "income",
        category: "Testing",
        date: "2026-04-03",
      },
    });

    expect(response.statusCode).toBe(403);
    expect(response.json().error.code).toBe("FORBIDDEN");
  });

  it("lets an analyst read records and dashboard summaries", async () => {
    const token = await login("analyst@blueledger.local", "Analyst@12345");

    const recordsResponse = await app.inject({
      method: "GET",
      url: "/api/records?page=1&pageSize=5",
      headers: { authorization: `Bearer ${token}` },
    });

    const summaryResponse = await app.inject({
      method: "GET",
      url: "/api/dashboard/summary",
      headers: { authorization: `Bearer ${token}` },
    });

    expect(recordsResponse.statusCode).toBe(200);
    expect(recordsResponse.json().items.length).toBeGreaterThan(0);
    expect(summaryResponse.statusCode).toBe(200);
    expect(summaryResponse.json().netBalance).toBeGreaterThan(0);
  });

  it("lets an admin create and delete records", async () => {
    const token = await login("admin@blueledger.local", "Admin@12345");

    const createResponse = await app.inject({
      method: "POST",
      url: "/api/records",
      headers: { authorization: `Bearer ${token}` },
      payload: {
        amount: 3100,
        type: "expense",
        category: "Security",
        date: "2026-04-03",
        notes: "Quarterly tooling review",
      },
    });

    expect(createResponse.statusCode).toBe(201);
    const createdRecord = createResponse.json<{ id: string }>();

    const deleteResponse = await app.inject({
      method: "DELETE",
      url: `/api/records/${createdRecord.id}`,
      headers: { authorization: `Bearer ${token}` },
    });

    expect(deleteResponse.statusCode).toBe(204);
  });

  it("rejects an invalid calendar date when creating a record", async () => {
    const token = await login("admin@blueledger.local", "Admin@12345");

    const response = await app.inject({
      method: "POST",
      url: "/api/records",
      headers: { authorization: `Bearer ${token}` },
      payload: {
        amount: 500,
        type: "income",
        category: "QA",
        date: "2026-99-99",
      },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json().error.code).toBe("INVALID_DATE");
  });

  it("rejects reversed dashboard date ranges", async () => {
    const token = await login("analyst@blueledger.local", "Analyst@12345");

    const response = await app.inject({
      method: "GET",
      url: "/api/dashboard/summary?startDate=2026-04-30&endDate=2026-03-01",
      headers: { authorization: `Bearer ${token}` },
    });

    expect(response.statusCode).toBe(400);
    expect(response.json().error.code).toBe("INVALID_DATE_RANGE");
  });
});
