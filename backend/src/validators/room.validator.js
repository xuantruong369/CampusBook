import { z } from "zod";

export const roomSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).default(10),
  keyword: z.string().max(100).optional(),
  status: z.enum(["ACTIVE", "MAINTENANCE", "INACTIVE"]).optional(),
});

export const roomIdSchema = z.object({
  id: z.string().uuid(),
});