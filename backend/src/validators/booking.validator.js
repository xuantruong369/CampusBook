import { z } from "zod";
import { BookingStatus } from "@prisma/client";

export const rejectBookingParamsSchema = z.object({
  id: z.uuid("Booking id must be a valid UUID"),
});

export const rejectBookingBodySchema = z.object({
  reason: z.string().trim().min(1, "Rejection reason is required"),
});

export const cancelBookingParamsSchema = z.object({
  id: z.uuid("Booking id must be a valid UUID"),
});

const dateTimeSchema = z.coerce.date({
  error: "Invalid datetime",
});

export const createBookingSchema = z
  .object({
    facilityId: z.uuid(),

    startAt: dateTimeSchema,

    endAt: dateTimeSchema,

    purpose: z.string().trim().min(1).max(255),
  })
  .superRefine((data, ctx) => {
    const now = new Date();

    if (data.endAt <= data.startAt) {
      ctx.addIssue({
        code: "custom",
        path: ["endAt"],
        message: "endAt must be greater than startAt",
      });
    }

    const maxDate = new Date(now);
    maxDate.setDate(maxDate.getDate() + 30);

    if (data.startAt < now) {
      ctx.addIssue({
        code: "custom",
        path: ["startAt"],
        message: "startAt must not be in the past",
      });
    }

    if (data.startAt > maxDate) {
      ctx.addIssue({
        code: "custom",
        path: ["startAt"],
        message: "startAt must be within 30 days from now",
      });
    }

    if (
      data.startAt.getFullYear() !== data.endAt.getFullYear() ||
      data.startAt.getMonth() !== data.endAt.getMonth() ||
      data.startAt.getDate() !== data.endAt.getDate()
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["endAt"],
        message: "Booking must start and end on the same day",
      });
    }

    const startMinutes =
      data.startAt.getHours() * 60 + data.startAt.getMinutes();

    const endMinutes = data.endAt.getHours() * 60 + data.endAt.getMinutes();

    const openingMinutes = 7 * 60;
    const closingMinutes = 21 * 60 + 30;

    if (startMinutes < openingMinutes || startMinutes > closingMinutes) {
      ctx.addIssue({
        code: "custom",
        path: ["startAt"],
        message: "startAt must be between 07:00 and 21:30",
      });
    }

    if (endMinutes < openingMinutes || endMinutes > closingMinutes) {
      ctx.addIssue({
        code: "custom",
        path: ["endAt"],
        message: "endAt must be between 07:00 and 21:30",
      });
    }
  });

export const bookingListQuerySchema = z.object({
  status: z.enum(BookingStatus).optional(),

  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const bookingDetailParamSchema = z.object({
  id: z.uuid(),
});
