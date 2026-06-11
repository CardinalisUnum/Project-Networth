import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3001),
  DATABASE_URL: z.string().url().optional(),
  FRONTEND_URL: z.string().url().default("http://localhost:5173"),
  REDIS_URL: z.string().url().optional(),
  JWT_PRIVATE_KEY: z.string().optional(),
  JWT_PUBLIC_KEY: z.string().optional(),
  JWT_REFRESH_SECRET: z.string().optional(),
  COOKIE_SECRET: z.string().min(1),
});

export const env = envSchema.parse(process.env);
