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
export const createRoomSchema = z.object({
  locationId: z.string().uuid(),

  floorId: z.string().uuid().nullable().optional(),

  code: z
    .string()
    .max(30)
    .refine((value) => value.trim().length > 0),

  name: z
    .string()
    .max(100)
    .refine((value) => value.trim().length > 0),

  type: z.enum([
    "CLASSROOM",
    "LAB",
    "HALL",
    "FOOTBALL_FIELD",
    "BADMINTON_COURT",
    "BASKETBALL_COURT",
    "OTHER",
  ]),

  capacity: z
    .number()
    .int()
    .positive()
    .nullable()
    .optional(),

  bookingType: z
    .enum(["AUTO", "APPROVAL"])
    .default("AUTO"),

  description: z
    .string()
    .nullable()
    .optional(),
});