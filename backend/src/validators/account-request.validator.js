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
