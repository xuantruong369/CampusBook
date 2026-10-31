import { z } from "zod";

export const getAccountRequestSchema = z.object({
  id: z.uuid(),
});

export const approveAccountRequestSchema = z.object({
  id: z.uuid(),
});

export const rejectAccountRequestParamsSchema = z.object({
  id: z.uuid(),
});

export const rejectAccountRequestBodySchema = z.object({
  rejectionReason: z.string().trim().min(1),
});

export const getAccountRequestListQuerySchema = z.strictObject({
  page: z.coerce
    .number()
    .int("Must be an integer")
    .min(1, "Must be a positive integer")
    .default(1),

  limit: z.coerce
    .number()
    .int("Must be an integer")
    .min(1, "Must be a positive integer")
    .max(100, "Must be between 1 and 100")
    .default(10),

  status: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(),

  search: z
    .string()
    .transform((value) => value.trim())
    .optional()
    .transform((value) => value || undefined),
});
