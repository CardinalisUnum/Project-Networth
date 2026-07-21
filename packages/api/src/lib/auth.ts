import crypto from "node:crypto";
import bcrypt from "bcrypt";
import type { FastifyInstance } from "fastify";
import { prisma } from "./prisma.js";
import { AuthError } from "./errors.js";

const BCRYPT_COST = 12;
const ACCESS_TOKEN_TTL = "15m";
const REFRESH_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export interface RequestMeta {
  userAgent: string | null;
  ipAddress: string | null;
}

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_COST);
}

export function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function signAccessToken(app: FastifyInstance, userId: string, orgId: string): string {
  return app.jwt.sign(
    { sub: userId, orgId, jti: crypto.randomUUID() },
    { expiresIn: ACCESS_TOKEN_TTL },
  );
}

function hashToken(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex");
}

export async function issueRefreshToken(userId: string, meta: RequestMeta): Promise<string> {
  const raw = crypto.randomBytes(32).toString("hex");
  await prisma.refreshToken.create({
    data: {
      token: hashToken(raw),
      userId,
      expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
      userAgent: meta.userAgent,
      ipAddress: meta.ipAddress,
    },
  });
  return raw;
}

export async function rotateRefreshToken(
  rawToken: string,
  meta: RequestMeta,
): Promise<{ userId: string; refreshToken: string }> {
  const hashed = hashToken(rawToken);
  const existing = await prisma.refreshToken.findUnique({ where: { token: hashed } });

  if (!existing) {
    throw new AuthError("Invalid refresh token");
  }

  if (existing.revokedAt) {
    // Reuse of an already-rotated token is a signal of theft — kill every
    // active session for this user, not just the one being replayed.
    await prisma.refreshToken.updateMany({
      where: { userId: existing.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    throw new AuthError("Refresh token reuse detected");
  }

  if (existing.expiresAt < new Date()) {
    throw new AuthError("Refresh token expired");
  }

  await prisma.refreshToken.update({
    where: { id: existing.id },
    data: { revokedAt: new Date() },
  });

  const refreshToken = await issueRefreshToken(existing.userId, meta);
  return { userId: existing.userId, refreshToken };
}

export async function revokeRefreshToken(rawToken: string): Promise<void> {
  const hashed = hashToken(rawToken);
  await prisma.refreshToken.updateMany({
    where: { token: hashed, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}

export function requestMeta(request: {
  headers: { "user-agent"?: string | undefined };
  ip: string;
}): RequestMeta {
  return {
    userAgent: typeof request.headers["user-agent"] === "string" ? request.headers["user-agent"] : null,
    ipAddress: request.ip,
  };
}
