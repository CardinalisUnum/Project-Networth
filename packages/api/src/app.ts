import cors from "@fastify/cors";
import cookie from "@fastify/cookie";
import helmet from "@fastify/helmet";
import jwt from "@fastify/jwt";
import rateLimit from "@fastify/rate-limit";
import fastify from "fastify";
import { z } from "zod";
import { env } from "./lib/env.js";
import { AppError } from "./lib/errors.js";

export function createApp() {
  const app = fastify({ logger: true });

  app.register(helmet, {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:", "blob:", "https://res.cloudinary.com"],
        connectSrc: ["'self'", env.FRONTEND_URL, "https://api.openai.com"],
      },
    },
    hsts: { maxAge: 31_536_000, includeSubDomains: true },
    frameguard: { action: "deny" },
    noSniff: true,
    referrerPolicy: { policy: "strict-origin-when-cross-origin" },
    permittedCrossDomainPolicies: false,
    hidePoweredBy: true,
  });

  app.register(cors, {
    origin: [env.FRONTEND_URL],
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-CSRF-Token"],
    maxAge: 86_400,
  });

  app.register(cookie, {
    secret: env.COOKIE_SECRET,
  });

  app.register(rateLimit, {
    max: 200,
    timeWindow: "1 minute",
  });

  if (env.JWT_PRIVATE_KEY && env.JWT_PUBLIC_KEY) {
    app.register(jwt, {
      secret: {
        private: env.JWT_PRIVATE_KEY,
        public: env.JWT_PUBLIC_KEY,
      },
      sign: { algorithm: "RS256" },
    });
  }

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({
        success: false,
        code: error.code,
        message: error.message,
        ...(env.NODE_ENV !== "production" ? { details: error.details } : {}),
      });
    }

    if (typeof error === "object" && error !== null && "code" in error) {
      const prismaError = error as { code?: string };
      if (prismaError.code === "P2002") {
        return reply.status(409).send({
          success: false,
          code: "CONFLICT",
          message: "Already exists",
        });
      }
    }

    request.log.error(error);
    return reply.status(500).send({
      success: false,
      code: "INTERNAL_ERROR",
      message: "Something went wrong",
    });
  });

  app.get("/healthz", async () => ({ success: true, data: { ok: true } }));
  app.get("/readyz", async () => ({ success: true, data: { ready: true } }));

  app.get("/api/v1", async () => ({
    success: true,
    data: {
      name: "NetWorth API",
      version: "0.1.0",
    },
  }));

  app.post("/api/v1/auth/login", async () => {
    throw new AppError(501, "NOT_IMPLEMENTED", "Auth flow is scaffolded but not wired to persistence yet");
  });

  app.post("/api/v1/auth/register", async () => {
    throw new AppError(501, "NOT_IMPLEMENTED", "Registration flow is scaffolded but not wired to persistence yet");
  });

  app.post("/api/v1/contacts", async (request, reply) => {
    const body = z.object({ name: z.string().min(1) }).parse(request.body);
    return reply.status(501).send({
      success: false,
      code: "NOT_IMPLEMENTED",
      message: `Contact creation scaffolded for ${body.name}`,
    });
  });

  return app;
}
