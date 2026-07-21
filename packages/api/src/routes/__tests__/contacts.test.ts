import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../../app.js";
import { prisma } from "../../lib/prisma.js";

interface AuthEnvelope {
  data: { accessToken: string };
}

interface ContactEnvelope {
  data: { id: string } & Record<string, unknown>;
}

interface ContactListEnvelope {
  data: unknown[];
}

const app = createApp();

async function registerAndGetToken(email: string): Promise<string> {
  const res = await app.inject({
    method: "POST",
    url: "/api/v1/auth/register",
    payload: { name: "Test User", email, password: "supersecretpassword" },
  });
  return res.json<AuthEnvelope>().data.accessToken;
}

beforeEach(async () => {
  await prisma.contact.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.membership.deleteMany();
  await prisma.organization.deleteMany();
  await prisma.user.deleteMany();
});

afterAll(async () => {
  await app.close();
  await prisma.$disconnect();
});

describe("Contacts", () => {
  it("rejects unauthenticated requests with 401", async () => {
    const res = await app.inject({ method: "GET", url: "/api/v1/contacts" });
    expect(res.statusCode).toBe(401);
  });

  it("creates and lists a contact scoped to the caller's org", async () => {
    const token = await registerAndGetToken("owner@example.com");

    const create = await app.inject({
      method: "POST",
      url: "/api/v1/contacts",
      headers: { authorization: `Bearer ${token}` },
      payload: { name: "Jamie Chen" },
    });
    expect(create.statusCode).toBe(201);

    const list = await app.inject({
      method: "GET",
      url: "/api/v1/contacts",
      headers: { authorization: `Bearer ${token}` },
    });
    expect(list.statusCode).toBe(200);
    expect(list.json<ContactListEnvelope>().data).toHaveLength(1);
  });

  it("returns 404 (never 403) for a contact belonging to another org", async () => {
    const tokenA = await registerAndGetToken("a@example.com");
    const tokenB = await registerAndGetToken("b@example.com");

    const create = await app.inject({
      method: "POST",
      url: "/api/v1/contacts",
      headers: { authorization: `Bearer ${tokenA}` },
      payload: { name: "Private Contact" },
    });
    const contactId = create.json<ContactEnvelope>().data.id;

    const res = await app.inject({
      method: "GET",
      url: `/api/v1/contacts/${contactId}`,
      headers: { authorization: `Bearer ${tokenB}` },
    });
    expect(res.statusCode).toBe(404);
  });

  it("returns 404 for a non-existent contact id", async () => {
    const token = await registerAndGetToken("missing@example.com");
    const res = await app.inject({
      method: "GET",
      url: "/api/v1/contacts/does-not-exist",
      headers: { authorization: `Bearer ${token}` },
    });
    expect(res.statusCode).toBe(404);
  });

  it("rejects invalid input with 422", async () => {
    const token = await registerAndGetToken("validation@example.com");
    const res = await app.inject({
      method: "POST",
      url: "/api/v1/contacts",
      headers: { authorization: `Bearer ${token}` },
      payload: { name: "" },
    });
    expect(res.statusCode).toBe(422);
  });
});
