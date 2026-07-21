import type { FastifyInstance, FastifyReply } from "fastify";
import { loginSchema, registerSchema } from "@networth/shared";
import { prisma } from "../lib/prisma.js";
import {
  hashPassword,
  verifyPassword,
  signAccessToken,
  issueRefreshToken,
  rotateRefreshToken,
  revokeRefreshToken,
  requestMeta,
} from "../lib/auth.js";
import { AuthError, ConflictError } from "../lib/errors.js";
import { env } from "../lib/env.js";

const REFRESH_COOKIE = "refreshToken";
const REFRESH_COOKIE_PATH = "/api/v1/auth";
const REFRESH_COOKIE_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;

function setRefreshCookie(reply: FastifyReply, token: string): void {
  reply.setCookie(REFRESH_COOKIE, token, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: REFRESH_COOKIE_PATH,
    maxAge: REFRESH_COOKIE_MAX_AGE_SECONDS,
    signed: true,
  });
}

function readRefreshCookie(request: { cookies: Record<string, string | undefined>; unsignCookie: (v: string) => { valid: boolean; value: string | null } }): string | null {
  const raw = request.cookies[REFRESH_COOKIE];
  if (!raw) return null;
  const unsigned = request.unsignCookie(raw);
  return unsigned.valid ? unsigned.value : null;
}

export function registerAuthRoutes(app: FastifyInstance): void {
  app.post("/api/v1/auth/register", async (request, reply) => {
    const body = registerSchema.parse(request.body);

    const existing = await prisma.user.findUnique({ where: { email: body.email } });
    if (existing) {
      throw new ConflictError("Email already registered");
    }

    const passwordHash = await hashPassword(body.password);

    const { userId, orgId } = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: { email: body.email, name: body.name, passwordHash },
      });
      const org = await tx.organization.create({
        data: { name: `${body.name}'s Workspace`, slug: created.id },
      });
      await tx.membership.create({
        data: { userId: created.id, organizationId: org.id, role: "OWNER" },
      });
      return { userId: created.id, orgId: org.id };
    });

    const accessToken = signAccessToken(app, userId, orgId);
    const refreshToken = await issueRefreshToken(userId, requestMeta(request));
    setRefreshCookie(reply, refreshToken);

    return reply.status(201).send({
      success: true,
      data: { accessToken, user: { id: userId, name: body.name, email: body.email } },
    });
  });

  app.post("/api/v1/auth/login", async (request, reply) => {
    const body = loginSchema.parse(request.body);

    const user = await prisma.user.findUnique({
      where: { email: body.email },
      include: { memberships: true },
    });

    const valid = user ? await verifyPassword(body.password, user.passwordHash) : false;
    const membership = user?.memberships[0];
    if (!user || !valid || !membership) {
      // Same message either way — never reveal whether the email exists.
      throw new AuthError("Invalid email or password");
    }

    const accessToken = signAccessToken(app, user.id, membership.organizationId);
    const refreshToken = await issueRefreshToken(user.id, requestMeta(request));
    setRefreshCookie(reply, refreshToken);

    return reply.send({
      success: true,
      data: { accessToken, user: { id: user.id, name: user.name, email: user.email } },
    });
  });

  app.post("/api/v1/auth/refresh", async (request, reply) => {
    const raw = readRefreshCookie(request);
    if (!raw) {
      throw new AuthError("Missing refresh token");
    }

    const { userId, refreshToken } = await rotateRefreshToken(raw, requestMeta(request));

    const membership = await prisma.membership.findFirst({ where: { userId } });
    if (!membership) {
      throw new AuthError("No organization membership");
    }

    const accessToken = signAccessToken(app, userId, membership.organizationId);
    setRefreshCookie(reply, refreshToken);

    return reply.send({ success: true, data: { accessToken } });
  });

  app.post("/api/v1/auth/logout", async (request, reply) => {
    const raw = readRefreshCookie(request);
    if (raw) {
      await revokeRefreshToken(raw);
    }
    reply.clearCookie(REFRESH_COOKIE, { path: REFRESH_COOKIE_PATH });
    return reply.send({ success: true, data: { loggedOut: true } });
  });
}
