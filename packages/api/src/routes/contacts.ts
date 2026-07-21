import type { FastifyInstance } from "fastify";
import { createContactSchema } from "@networth/shared";
import { prisma } from "../lib/prisma.js";
import { NotFoundError } from "../lib/errors.js";
import { getAuthContext } from "../plugins/auth.js";

const updateContactSchema = createContactSchema.partial();

/**
 * Zod maps an absent optional field to `undefined`; Prisma's update inputs
 * reject an explicit `undefined` under exactOptionalPropertyTypes, so keys
 * that weren't sent by the client must be dropped, not passed through.
 */
function stripUndefined<T extends Record<string, unknown>>(
  value: T,
): { [K in keyof T]?: Exclude<T[K], undefined> } {
  const result: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(value)) {
    if (val !== undefined) {
      result[key] = val;
    }
  }
  return result as { [K in keyof T]?: Exclude<T[K], undefined> };
}

export function registerContactRoutes(app: FastifyInstance): void {
  app.get("/api/v1/contacts", { preHandler: app.requireAuth }, async (request) => {
    const { orgId } = getAuthContext(request);
    const contacts = await prisma.contact.findMany({
      where: { organizationId: orgId },
      orderBy: { createdAt: "desc" },
    });
    return { success: true, data: contacts };
  });

  app.post("/api/v1/contacts", { preHandler: app.requireAuth }, async (request, reply) => {
    const { userId, orgId } = getAuthContext(request);
    const body = createContactSchema.parse(request.body);
    const contact = await prisma.contact.create({
      data: {
        userId,
        organizationId: orgId,
        name: body.name,
        email: body.email ?? null,
        phone: body.phone ?? null,
        avatarUrl: body.avatarUrl ?? null,
        company: body.company ?? null,
        role: body.role ?? null,
        linkedinUrl: body.linkedinUrl ?? null,
        website: body.website ?? null,
        priority: body.priority,
        field: body.field,
        anchorNote: body.anchorNote ?? null,
        notes: body.notes ?? null,
        tags: body.tags,
      },
    });
    return reply.status(201).send({ success: true, data: contact });
  });

  app.get("/api/v1/contacts/:id", { preHandler: app.requireAuth }, async (request) => {
    const { orgId } = getAuthContext(request);
    const { id } = request.params as { id: string };
    const contact = await prisma.contact.findFirst({ where: { id, organizationId: orgId } });
    if (!contact) {
      throw new NotFoundError("Contact not found");
    }
    return { success: true, data: contact };
  });

  app.patch("/api/v1/contacts/:id", { preHandler: app.requireAuth }, async (request) => {
    const { orgId } = getAuthContext(request);
    const { id } = request.params as { id: string };
    const body = updateContactSchema.parse(request.body);

    const existing = await prisma.contact.findFirst({ where: { id, organizationId: orgId } });
    if (!existing) {
      throw new NotFoundError("Contact not found");
    }

    const contact = await prisma.contact.update({ where: { id }, data: stripUndefined(body) });
    return { success: true, data: contact };
  });

  app.delete("/api/v1/contacts/:id", { preHandler: app.requireAuth }, async (request, reply) => {
    const { orgId } = getAuthContext(request);
    const { id } = request.params as { id: string };

    const existing = await prisma.contact.findFirst({ where: { id, organizationId: orgId } });
    if (!existing) {
      throw new NotFoundError("Contact not found");
    }

    await prisma.contact.delete({ where: { id } });
    return reply.status(204).send();
  });
}
