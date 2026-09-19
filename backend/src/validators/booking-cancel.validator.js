import { z } from "zod";

export const cancelBookingParamsSchema = z.object({
  id: z.string().uuid("Booking id must be a valid UUID"),
});
