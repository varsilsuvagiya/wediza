import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  // Production requires 8+ characters. Development allows 6 so the owner's local test account works.
  password: z.string().min(process.env.NODE_ENV === "development" ? 6 : 8).max(200),
});

export type LoginState = { error?: string; email?: string };
