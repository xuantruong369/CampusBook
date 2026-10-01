import { z } from "zod";
import { BookingStatus } from "@prisma/client";

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

const dateTimeSchema = z.coerce.date({
  error: "Invalid datetime",
});

export const scheduleQuerySchema = z
  .object({
    from: dateTimeSchema.optional(),
    to: dateTimeSchema.optional(),
    facilityId: z.uuid().optional(),
    status: z.enum(BookingStatus).optional(),
  })
  .transform((query) => {
    const now = new Date();

    let { from, to } = query;

    if (!from && !to) {
      from = new Date(now.getTime() - THIRTY_DAYS_MS);
      to = now;
    } else if (from && !to) {
      to = now;
    } else if (!from && to) {
      from = new Date(to.getTime() - THIRTY_DAYS_MS);
    }

    return {
      ...query,
      from,
      to,
    };
  })
  .refine((query) => query.from < query.to, {
    path: ["from"],
    error: "from must be earlier than to",
  });
