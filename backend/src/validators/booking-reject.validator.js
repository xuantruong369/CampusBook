import { z } from "zod";

export const rejectBookingSchema = z.object({
  params: z.object({
    id: z.string().uuid("Booking id must be a valid UUID"),
  }),
  body: z.object({
    reason: z.string().trim().min(1, "Rejection reason is required"),
  }),
});
