import { z } from "zod";

export const getLecturersQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(20),

  search: z.string().max(100).optional(),

  status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),

  department: z.string().max(100).optional(),

  sortBy: z.enum(["fullName", "employeeCode", "createdAt"]).default("fullName"),

  sortOrder: z.enum(["asc", "desc"]).default("asc"),
});

export const updateLecturerStatusParamsSchema = z.object({
  id: z.uuid(),
});

export const updateLecturerStatusBodySchema = z
  .object({
    status: z.enum(["ACTIVE", "INACTIVE"]),
  })
  .strict();
