import { z } from "zod";
import { FacilityStatus } from "@prisma/client";

export const roomListSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).default(10),

  keyword: z.string().max(100).optional()
    .transform((value) => {
      const trimmed = value?.trim();
      return trimmed || undefined;
    }),

  status: z.enum(FacilityStatus).optional(),
});

export const roomDetailSchema = z.object({
  id: z.uuid(),
});
export const roomCreateSchema = z.object({
  locationId: z.uuid(),

  floorId: z.uuid().nullable().optional(),

  code: z.string().max(30)
    .refine((value) => value.trim().length > 0, {
      message: "Code cannot be empty",
    }),

  name: z.string().max(100)
    .refine((value) => value.trim().length > 0, {
      message: "Name cannot be empty",
    }),

  type: z.enum([
    "CLASSROOM",
    "LAB",
    "HALL",
    "FOOTBALL_FIELD",
    "BADMINTON_COURT",
    "BASKETBALL_COURT",
    "OTHER",
  ]),

  capacity: z.number().int().positive().nullable().optional(),

  bookingType: z.enum(["AUTO", "APPROVAL"]).optional(),

  description: z.string().nullable().optional(),
});