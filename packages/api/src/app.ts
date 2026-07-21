import cors from "@fastify/cors";
import cookie from "@fastify/cookie";
import helmet from "@fastify/helmet";
import jwt from "@fastify/jwt";
import rateLimit from "@fastify/rate-limit";
import fastify from "fastify";
import { ZodError } from "zod";
import { env } from "./lib/env.js";
import { AppError } from "./lib/errors.js";
import { registerAuthPlugin } from "./plugins/auth.js";
import { registerAuthRoutes } from "./routes/auth.js";
import { registerContactRoutes } from "./routes/contacts.js";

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

  app.register(jwt, {
    secret: {
      private: env.JWT_PRIVATE_KEY,
      public: env.JWT_PUBLIC_KEY,
    },
    sign: { algorithm: "RS256" },
  });

  registerAuthPlugin(app);

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({
        success: false,
        code: error.code,
        message: error.message,
        ...(env.NODE_ENV !== "production" ? { details: error.details } : {}),
      });
    }

    if (error instanceof ZodError) {
      return reply.status(422).send({
        success: false,
        code: "VALIDATION_ERROR",
        message: "Invalid request",
        ...(env.NODE_ENV !== "production" ? { details: error.issues } : {}),
      });
    }

    if (error.code === "P2002") {
      return reply.status(409).send({
        success: false,
        code: "CONFLICT",
        message: "Already exists",
      });
    }

    request.log.error(error);
    return reply.status(500).send({
      success: false,
      code: "INTERNAL_ERROR",
      message: "Something went wrong",
    });
  });

  app.get("/healthz", () => ({ success: true, data: { ok: true } }));
  app.get("/readyz", () => ({ success: true, data: { ready: true } }));

  app.get("/api/v1", () => ({
    success: true,
    data: {
      name: "NetWorth API",
      version: "0.1.0",
    },
  }));

  app.register(registerAuthRoutes);
  app.register(registerContactRoutes);

  return app;
}
