import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { AuthError } from "../lib/errors.js";

export interface AuthContext {
  userId: string;
  orgId: string;
}

declare module "fastify" {
  interface FastifyRequest {
    authContext?: AuthContext;
  }
  interface FastifyInstance {
    requireAuth: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

interface AccessTokenPayload {
  sub: string;
  orgId: string;
}

export function registerAuthPlugin(app: FastifyInstance): void {
  app.decorateRequest("authContext", undefined);

  app.decorate("requireAuth", async function requireAuth(request: FastifyRequest): Promise<void> {
    try {
      const payload = await request.jwtVerify<AccessTokenPayload>();
      request.authContext = { userId: payload.sub, orgId: payload.orgId };
    } catch {
      throw new AuthError();
    }
  });
}

export function getAuthContext(request: FastifyRequest): AuthContext {
  if (!request.authContext) {
    throw new AuthError();
  }
  return request.authContext;
}
