import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../app.js";
import { prisma } from "../../lib/prisma.js";

interface AuthEnvelope {
  success: boolean;
  data: { accessToken: string; user: { id: string; name: string; email: string } };
}

const app = createApp();

beforeEach(async () => {
  await prisma.refreshToken.deleteMany();
  await prisma.membership.deleteMany();
  await prisma.organization.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await app.close();
  await prisma.$disconnect();
});

describe("POST /api/v1/auth/register", () => {
  it("creates a user, personal org, and OWNER membership; returns 201", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/v1/auth/register",
      payload: { name: "Ada Lovelace", email: "ada@example.com", password: "supersecretpassword" },
    });

    expect(res.statusCode).toBe(201);
    const body = res.json<AuthEnvelope>();
    expect(body.success).toBe(true);
    expect(body.data.accessToken).toBeTypeOf("string");

    const user = await prisma.user.findUnique({ where: { email: "ada@example.com" } });
    if (!user) {
      throw new Error("expected user to have been created");
    }

    const membership = await prisma.membership.findFirst({ where: { userId: user.id } });
    expect(membership?.role).toBe("OWNER");
  });

  it("rejects a duplicate email with 409", async () => {
    const payload = { name: "Ada", email: "dup@example.com", password: "supersecretpassword" };
    await app.inject({ method: "POST", url: "/api/v1/auth/register", payload });

    const res = await app.inject({ method: "POST", url: "/api/v1/auth/register", payload });
    expect(res.statusCode).toBe(409);
  });

  it("rejects invalid input with 422", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/v1/auth/register",
      payload: { name: "", email: "not-an-email", password: "short" },
    });
    expect(res.statusCode).toBe(422);
  });
});

describe("POST /api/v1/auth/login", () => {
  it("returns 200 and an access token for correct credentials", async () => {
    await app.inject({
      method: "POST",
      url: "/api/v1/auth/register",
      payload: { name: "Grace Hopper", email: "grace@example.com", password: "supersecretpassword" },
    });

    const res = await app.inject({
      method: "POST",
      url: "/api/v1/auth/login",
      payload: { email: "grace@example.com", password: "supersecretpassword" },
    });

    expect(res.statusCode).toBe(200);
    expect(res.json<AuthEnvelope>().data.accessToken).toBeTypeOf("string");
  });

  it("returns 401 for a wrong password", async () => {
    await app.inject({
      method: "POST",
      url: "/api/v1/auth/register",
      payload: { name: "Grace", email: "grace2@example.com", password: "supersecretpassword" },
    });

    const res = await app.inject({
      method: "POST",
      url: "/api/v1/auth/login",
      payload: { email: "grace2@example.com", password: "wrongpassword123" },
    });

    expect(res.statusCode).toBe(401);
  });

  it("returns 401 for an unknown email (same message as wrong password)", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/v1/auth/login",
      payload: { email: "nobody@example.com", password: "supersecretpassword" },
    });

    expect(res.statusCode).toBe(401);
  });
});
