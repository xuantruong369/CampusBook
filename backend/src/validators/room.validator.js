import { z } from "zod";
import { FacilityStatus } from "@prisma/client";

export const roomListSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).default(10),

  keyword: z
    .string()
    .max(100)
    .optional()
    .transform((value) => {
      const trimmed = value?.trim();
      return trimmed || undefined;
    }),

  status: z.enum(FacilityStatus).optional(),
});

export const roomDetailSchema = z.object({
  id: z.uuid(),
});