import { z } from "zod";

export const roomUsageStatisticsQuerySchema = z
  .object({
    startAt: z.coerce.date(),
    endAt: z.coerce.date(),
  })
  .refine(({ startAt, endAt }) => startAt < endAt, {
    message: "startAt must be before endAt",
    path: ["startAt"],
  });

export const usageStatisticsSchema = z
  .object({
    startAt: z.coerce.date(),
    endAt: z.coerce.date(),
    groupBy: z.enum(["day", "week", "month"]),
  })
  .refine(({ startAt, endAt }) => startAt < endAt, {
    message: "startAt must be earlier than endAt",
    path: ["startAt"],
  });
