import { Type } from "@sinclair/typebox";
import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { ErrorResponseSchema } from "../../lib/api-schemas.js";
import {
  createRecord,
  deleteRecord,
  getRecordById,
  listRecords,
  updateRecord,
} from "./records.service.js";
import {
  CreateRecordBodySchema,
  RecordListQuerySchema,
  RecordListResponseSchema,
  RecordSchema,
  UpdateRecordBodySchema,
} from "./records.schemas.js";

const RecordIdParamSchema = Type.Object({
  id: Type.String({ minLength: 1 }),
});

export const recordsRoutes: FastifyPluginAsyncTypebox = async (app) => {
  app.get(
    "/",
    {
      schema: {
        tags: ["Records"],
        security: [{ bearerAuth: [] }],
        querystring: RecordListQuerySchema,
        response: {
          200: RecordListResponseSchema,
          401: ErrorResponseSchema,
          403: ErrorResponseSchema,
        },
      },
      preHandler: [app.authenticate, app.requireRoles(["analyst", "admin"])],
    },
    async (request) => listRecords(app.db, request.query),
  );

  app.get(
    "/:id",
    {
      schema: {
        tags: ["Records"],
        security: [{ bearerAuth: [] }],
        params: RecordIdParamSchema,
        response: {
          200: RecordSchema,
          401: ErrorResponseSchema,
          403: ErrorResponseSchema,
          404: ErrorResponseSchema,
        },
      },
      preHandler: [app.authenticate, app.requireRoles(["analyst", "admin"])],
    },
    async (request) => getRecordById(app.db, request.params.id),
  );

  app.post(
    "/",
    {
      schema: {
        tags: ["Records"],
        security: [{ bearerAuth: [] }],
        body: CreateRecordBodySchema,
        response: {
          201: RecordSchema,
          400: ErrorResponseSchema,
          401: ErrorResponseSchema,
          403: ErrorResponseSchema,
        },
      },
      preHandler: [app.authenticate, app.requireRoles(["admin"])],
    },
    async (request, reply) => {
      const record = createRecord(app.db, request.userContext.id, request.body);
      reply.code(201);
      return record;
    },
  );

  app.patch(
    "/:id",
    {
      schema: {
        tags: ["Records"],
        security: [{ bearerAuth: [] }],
        params: RecordIdParamSchema,
        body: UpdateRecordBodySchema,
        response: {
          200: RecordSchema,
          400: ErrorResponseSchema,
          401: ErrorResponseSchema,
          403: ErrorResponseSchema,
          404: ErrorResponseSchema,
        },
      },
      preHandler: [app.authenticate, app.requireRoles(["admin"])],
    },
    async (request) => updateRecord(app.db, request.params.id, request.body),
  );

  app.delete(
    "/:id",
    {
      schema: {
        tags: ["Records"],
        security: [{ bearerAuth: [] }],
        params: RecordIdParamSchema,
        response: {
          204: Type.Null(),
          401: ErrorResponseSchema,
          403: ErrorResponseSchema,
          404: ErrorResponseSchema,
        },
      },
      preHandler: [app.authenticate, app.requireRoles(["admin"])],
    },
    async (request, reply) => {
      deleteRecord(app.db, request.params.id);
      reply.code(204);
      return null;
    },
  );
};
