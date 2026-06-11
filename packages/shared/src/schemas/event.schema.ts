import { z } from "zod";

export const eventCategorySchema = z.enum([
  "CONFERENCE",
  "MEETUP",
  "WORKSHOP",
  "DINNER",
  "NETWORKING",
  "INTERVIEW",
  "COFFEE",
  "ONLINE",
  "OTHER",
]);

export const createEventSchema = z.object({
  title: z.string().min(1).max(140).trim(),
  description: z.string().max(1000).trim().optional(),
  category: eventCategorySchema.default("NETWORKING"),
  date: z.coerce.date(),
  location: z.string().max(120).trim().optional(),
  venue: z.string().max(120).trim().optional(),
  imageUrl: z.string().url().optional(),
  url: z.string().url().optional(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
