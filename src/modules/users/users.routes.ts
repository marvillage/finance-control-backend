import { Type } from "@sinclair/typebox";
import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { ErrorResponseSchema } from "../../lib/api-schemas.js";
import { createUser, getUserById, listUsers, updateUser } from "./users.service.js";
import {
  CreateUserBodySchema,
  UpdateUserBodySchema,
  UserSchema,
} from "./users.schemas.js";

const UserIdParamSchema = Type.Object({
  id: Type.String({ minLength: 1 }),
});

export const usersRoutes: FastifyPluginAsyncTypebox = async (app) => {
  app.get(
    "/",
    {
      schema: {
        tags: ["Users"],
        security: [{ bearerAuth: [] }],
        response: {
          200: Type.Object({ items: Type.Array(UserSchema) }),
          401: ErrorResponseSchema,
          403: ErrorResponseSchema,
        },
      },
      preHandler: [app.authenticate, app.requireRoles(["admin"])],
    },
    async () => ({ items: listUsers(app.db) }),
  );

  app.post(
    "/",
    {
      schema: {
        tags: ["Users"],
        security: [{ bearerAuth: [] }],
        body: CreateUserBodySchema,
        response: {
          201: UserSchema,
          400: ErrorResponseSchema,
          401: ErrorResponseSchema,
          403: ErrorResponseSchema,
          409: ErrorResponseSchema,
        },
      },
      preHandler: [app.authenticate, app.requireRoles(["admin"])],
    },
    async (request, reply) => {
      const user = createUser(app.db, request.body);
      reply.code(201);
      return user;
    },
  );

  app.get(
    "/me",
    {
      schema: {
        tags: ["Users"],
        security: [{ bearerAuth: [] }],
        response: {
          200: UserSchema,
          401: ErrorResponseSchema,
          403: ErrorResponseSchema,
        },
      },
      preHandler: [app.authenticate],
    },
    async (request) => getUserById(app.db, request.userContext.id),
  );

  app.get(
    "/:id",
    {
      schema: {
        tags: ["Users"],
        security: [{ bearerAuth: [] }],
        params: UserIdParamSchema,
        response: {
          200: UserSchema,
          401: ErrorResponseSchema,
          403: ErrorResponseSchema,
          404: ErrorResponseSchema,
        },
      },
      preHandler: [app.authenticate, app.requireRoles(["admin"])],
    },
    async (request) => getUserById(app.db, request.params.id),
  );

  app.patch(
    "/:id",
    {
      schema: {
        tags: ["Users"],
        security: [{ bearerAuth: [] }],
        params: UserIdParamSchema,
        body: UpdateUserBodySchema,
        response: {
          200: UserSchema,
          400: ErrorResponseSchema,
          401: ErrorResponseSchema,
          403: ErrorResponseSchema,
          404: ErrorResponseSchema,
          409: ErrorResponseSchema,
        },
      },
      preHandler: [app.authenticate, app.requireRoles(["admin"])],
    },
    async (request) => updateUser(app.db, request.params.id, request.body),
  );
};
