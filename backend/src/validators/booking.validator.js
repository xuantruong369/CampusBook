import { z } from "zod";

export const rejectBookingParamsSchema = z.object({
  id: z.uuid("Booking id must be a valid UUID"),
});

export const rejectBookingBodySchema = z.object({
  reason: z.string().trim().min(1, "Rejection reason is required"),
});

export const cancelBookingParamsSchema = z.object({
  id: z.uuid("Booking id must be a valid UUID"),
});
