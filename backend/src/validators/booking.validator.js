import { z } from "zod";

export const cancelBookingParamsSchema = z.object({
  id: z.uuid("Booking id must be a valid UUID"),
});
