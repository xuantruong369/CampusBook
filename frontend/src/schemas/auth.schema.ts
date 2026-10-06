import { z } from "zod";

export const loginSchema = z.object({
  email: z.email(),
  password: z
    .string()
    .min(8)
    .max(100)
    .regex(/^[A-Za-z0-9_]{8,100}$/),
});

export type LoginFormData = z.infer<typeof loginSchema>;
