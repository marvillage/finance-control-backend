import { Type } from "@sinclair/typebox";
import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { ErrorResponseSchema, IsoDateSchema } from "../../lib/api-schemas.js";
import { getRecentActivity, getSummary, getTrend } from "./dashboard.service.js";

const DashboardQuerySchema = Type.Object({
  startDate: Type.Optional(IsoDateSchema),
  endDate: Type.Optional(IsoDateSchema),
});

const TrendQuerySchema = Type.Object({
  startDate: Type.Optional(IsoDateSchema),
  endDate: Type.Optional(IsoDateSchema),
  interval: Type.Optional(
    Type.Union([Type.Literal("monthly"), Type.Literal("weekly")]),
  ),
});

const RecentActivityQuerySchema = Type.Object({
  startDate: Type.Optional(IsoDateSchema),
  endDate: Type.Optional(IsoDateSchema),
  limit: Type.Optional(Type.Integer({ minimum: 1, maximum: 20, default: 5 })),
});

export const dashboardRoutes: FastifyPluginAsyncTypebox = async (app) => {
  const preHandler = [app.authenticate, app.requireRoles(["viewer", "analyst", "admin"])];

  app.get(
    "/summary",
    {
      schema: {
        tags: ["Dashboard"],
        security: [{ bearerAuth: [] }],
        querystring: DashboardQuerySchema,
        response: {
          200: Type.Object({
            totalIncome: Type.Number(),
            totalExpenses: Type.Number(),
            netBalance: Type.Number(),
            recordCount: Type.Integer(),
            categoryTotals: Type.Array(
              Type.Object({
                category: Type.String(),
                type: Type.String(),
                total: Type.Number(),
              }),
            ),
          }),
          401: ErrorResponseSchema,
          403: ErrorResponseSchema,
        },
      },
      preHandler,
    },
    async (request) => getSummary(app.db, request.query),
  );

  app.get(
    "/trends",
    {
      schema: {
        tags: ["Dashboard"],
        security: [{ bearerAuth: [] }],
        querystring: TrendQuerySchema,
        response: {
          200: Type.Object({
            items: Type.Array(
              Type.Object({
                bucket: Type.String(),
                income: Type.Number(),
                expenses: Type.Number(),
                net: Type.Number(),
              }),
            ),
          }),
          400: ErrorResponseSchema,
          401: ErrorResponseSchema,
          403: ErrorResponseSchema,
        },
      },
      preHandler,
    },
    async (request) => ({ items: getTrend(app.db, request.query) }),
  );

  app.get(
    "/recent-activity",
    {
      schema: {
        tags: ["Dashboard"],
        security: [{ bearerAuth: [] }],
        querystring: RecentActivityQuerySchema,
        response: {
          200: Type.Object({
            items: Type.Array(
              Type.Object({
                id: Type.String(),
                amount: Type.Number(),
                type: Type.String(),
                category: Type.String(),
                date: Type.String(),
                notes: Type.Union([Type.String(), Type.Null()]),
                createdBy: Type.String(),
                createdAt: Type.String(),
              }),
            ),
          }),
          401: ErrorResponseSchema,
          403: ErrorResponseSchema,
        },
      },
      preHandler,
    },
    async (request) => ({ items: getRecentActivity(app.db, request.query) }),
  );
};
