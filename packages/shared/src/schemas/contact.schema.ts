import { z } from "zod";

const phonePattern = /^\+?[\d\s\-().]{7,20}$/;

export const contactPrioritySchema = z.enum(["VIP", "KEY", "STANDARD"]);
export const contactFieldSchema = z.enum([
  "DESIGN",
  "ENGINEERING",
  "PRODUCT",
  "INVESTMENT",
  "STARTUP",
  "MARKETING",
  "OPERATIONS",
  "LEGAL",
  "FINANCE",
  "RESEARCH",
  "OTHER",
]);

export const createContactSchema = z.object({
  name: z.string().min(1).max(100).trim(),
  email: z.string().email().trim().toLowerCase().optional(),
  phone: z.string().regex(phonePattern).optional(),
  avatarUrl: z.string().url().optional(),
  company: z.string().max(120).trim().optional(),
  role: z.string().max(120).trim().optional(),
  linkedinUrl: z.string().url().optional(),
  website: z.string().url().optional(),
  priority: contactPrioritySchema.default("STANDARD"),
  field: contactFieldSchema.default("OTHER"),
  anchorNote: z.string().max(500).trim().optional(),
  notes: z.string().max(5000).trim().optional(),
  tags: z.array(z.string().min(1).max(50)).default([]),
});

export type CreateContactInput = z.infer<typeof createContactSchema>;
