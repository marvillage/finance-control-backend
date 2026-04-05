import type Database from "better-sqlite3";
import type { FastifyReply, FastifyRequest } from "fastify";
import type { AuthenticatedUser } from "../lib/contracts.js";
import type { Role } from "../lib/constants.js";

declare module "fastify" {
  interface FastifyInstance {
    db: Database.Database;
    authenticate(request: FastifyRequest, reply: FastifyReply): Promise<void>;
    requireRoles(
      roles: Role[],
    ): (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }

  interface FastifyRequest {
    userContext: AuthenticatedUser;
  }
}

export {};

