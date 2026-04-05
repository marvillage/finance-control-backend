import { Type } from "@sinclair/typebox";
import type { FastifyPluginAsyncTypebox } from "@fastify/type-provider-typebox";
import { ErrorResponseSchema } from "../../lib/api-schemas.js";
import { verifyUserCredentials } from "../users/users.service.js";
import { UserSchema } from "../users/users.schemas.js";

const LoginBodySchema = Type.Object({
  email: Type.String({ format: "email", maxLength: 120 }),
  password: Type.String({ minLength: 8, maxLength: 128 }),
});

export const authRoutes: FastifyPluginAsyncTypebox = async (app) => {
  app.post(
    "/login",
    {
      schema: {
        tags: ["Auth"],
        body: LoginBodySchema,
        response: {
          200: Type.Object({
            token: Type.String(),
            user: UserSchema,
          }),
          401: ErrorResponseSchema,
          403: ErrorResponseSchema,
        },
      },
    },
    async (request) => {
      const user = verifyUserCredentials(app.db, request.body.email, request.body.password);
      const token = await app.jwt.sign({ sub: user.id });

      return { token, user };
    },
  );
};
