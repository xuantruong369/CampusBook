import { z } from "zod";

export const createBookingSchema = z.object({
  facilityId: z.string().uuid(),
  startAt: z.coerce.date(),
  endAt: z.coerce.date(),
  purpose: z.string().min(1).max(255),
});