import { z } from "zod";
import { BookingStatus } from "@prisma/client";

export const createBookingSchema = z
  .object({
    facilityId: z.string().uuid(),

    startAt: z.coerce.date(),

    endAt: z.coerce.date(),

    purpose: z.string().trim().min(1).max(255),
  })
  .refine((data) => data.endAt > data.startAt, {
    path: ["endAt"],
    message: "End time must be after start time",
  })
  .refine((data) => {
    const now = new Date();
    const maxDate = new Date();
    maxDate.setDate(now.getDate() + 30);

    return data.startAt >= now && data.startAt <= maxDate;
  }, {
    path: ["startAt"],
    message: "Start time must be within 30 days",
  });


export const bookingListQuerySchema = z.object({
  status: z.enum(BookingStatus).optional(),

  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const bookingDetailParamSchema = z.object({
  id: z.uuid(),
});