import fastify from "fastify";
import cors from "@fastify/cors";
import jwt from "@fastify/jwt";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import type { TypeBoxTypeProvider } from "@fastify/type-provider-typebox";
import type { FastifyReply, FastifyRequest } from "fastify";
import { config } from "./config.js";
import { createDatabase } from "./db/database.js";
import { demoCredentials, seedDemoData } from "./db/seed.js";
import type { Role } from "./lib/constants.js";
import { AppError, isAppError } from "./lib/errors.js";
import { renderLandingPage } from "./lib/landing-page.js";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { dashboardRoutes } from "./modules/dashboard/dashboard.routes.js";
import { recordsRoutes } from "./modules/records/records.routes.js";
import { usersRoutes } from "./modules/users/users.routes.js";
import { getUserIdentityById } from "./modules/users/users.service.js";

interface BuildAppOptions {
  databasePath?: string;
  jwtSecret?: string;
  logger?: boolean;
  seedData?: boolean;
}

const swaggerCss = `
  body { background: #06101d !important; }
  .swagger-ui, .swagger-ui .info .title, .swagger-ui .opblock-tag, .swagger-ui .scheme-container {
    color: #edf6ff !important;
  }
  .swagger-ui .scheme-container,
  .swagger-ui .opblock,
  .swagger-ui .model-box,
  .swagger-ui section.models {
    background: #081426 !important;
    border-color: rgba(88, 157, 255, 0.24) !important;
    box-shadow: none !important;
  }
  .swagger-ui .topbar { background: linear-gradient(90deg, #06101d, #0b2444) !important; }
  .swagger-ui .btn.authorize { background: #3ca6ff !important; border-color: #3ca6ff !important; color: #05111e !important; }
  .swagger-ui .opblock.opblock-post { border-color: rgba(77, 181, 255, 0.45) !important; background: rgba(20, 80, 145, 0.18) !important; }
  .swagger-ui .opblock.opblock-get { border-color: rgba(98, 191, 255, 0.35) !important; background: rgba(14, 36, 64, 0.65) !important; }
  .swagger-ui .opblock.opblock-delete { border-color: rgba(255, 110, 110, 0.35) !important; background: rgba(78, 19, 19, 0.45) !important; }
  .swagger-ui .opblock.opblock-patch { border-color: rgba(255, 191, 76, 0.35) !important; background: rgba(87, 57, 11, 0.35) !important; }
  .swagger-ui input, .swagger-ui textarea, .swagger-ui select {
    background: #06101d !important;
    color: #edf6ff !important;
    border-color: rgba(88, 157, 255, 0.3) !important;
  }
`;

const createUnauthorizedError = () =>
  new AppError(401, "UNAUTHORIZED", "Authentication required");

export const buildApp = async (options: BuildAppOptions = {}) => {
  const app = fastify({
    logger: options.logger ?? false,
  }).withTypeProvider<TypeBoxTypeProvider>();

  const db = createDatabase(options.databasePath ?? config.databasePath);
  app.decorate("db", db);

  if (options.seedData ?? config.seedDemoData) {
    seedDemoData(db);
  }

  await app.register(cors, { origin: true });
  await app.register(jwt, { secret: options.jwtSecret ?? config.jwtSecret });
  await app.register(swagger, {
    openapi: {
      info: {
        title: config.appName,
        version: "1.0.0",
        description:
          "Role-aware finance API for records, analytics, and access control assessment flows.",
      },
      servers: [{ url: "http://localhost:3000", description: "Local development server" }],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: "http",
            scheme: "bearer",
            bearerFormat: "JWT",
          },
        },
      },
    },
  });
  await app.register(swaggerUi, {
    routePrefix: "/docs",
    uiConfig: {
      docExpansion: "list",
      deepLinking: false,
    },
    staticCSP: true,
    theme: {
      css: [{ filename: "theme.css", content: swaggerCss }],
    },
  });

  app.decorate(
    "authenticate",
    async function authenticate(request: FastifyRequest, _reply: FastifyReply) {
      try {
        const payload = await request.jwtVerify<{ sub: string }>();
        request.userContext = getUserIdentityById(this.db, payload.sub);
      } catch (error) {
        if (isAppError(error)) {
          throw error;
        }

        throw createUnauthorizedError();
      }
    },
  );

  app.decorate("requireRoles", function requireRoles(allowedRoles: Role[]) {
    return async (request: FastifyRequest) => {
      if (!request.userContext) {
        throw createUnauthorizedError();
      }

      if (!allowedRoles.includes(request.userContext.role)) {
        throw new AppError(
          403,
          "FORBIDDEN",
          `This action requires one of the following roles: ${allowedRoles.join(", ")}`,
        );
      }
    };
  });

  app.get("/", async (_request, reply) => {
    reply.type("text/html").send(renderLandingPage());
  });

  app.get("/health", async () => ({
    status: "ok",
    app: config.appName,
    seededDemoUsers: demoCredentials.map(({ role, email }) => ({ role, email })),
  }));

  app.setErrorHandler((error, request, reply) => {
    const validationError =
      typeof error === "object" && error !== null && "validation" in error
        ? error.validation
        : undefined;

    if (validationError) {
      reply.status(400).send({
        error: {
          code: "VALIDATION_ERROR",
          message: "Request validation failed",
          details: validationError,
        },
      });
      return;
    }

    if (isAppError(error)) {
      reply.status(error.statusCode).send({
        error: {
          code: error.code,
          message: error.message,
          details: error.details,
        },
      });
      return;
    }

    request.log.error(error);
    reply.status(500).send({
      error: {
        code: "INTERNAL_SERVER_ERROR",
        message: "An unexpected error occurred",
      },
    });
  });

  await app.register(authRoutes, { prefix: "/api/auth" });
  await app.register(usersRoutes, { prefix: "/api/users" });
  await app.register(recordsRoutes, { prefix: "/api/records" });
  await app.register(dashboardRoutes, { prefix: "/api/dashboard" });

  app.addHook("onClose", async () => {
    db.close();
  });

  return app;
};
