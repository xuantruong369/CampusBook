import { z } from "zod";

export const createBookingSchema = z
  .object({
    facilityId: z.string().uuid(),

    startAt: z.coerce.date(),

    endAt: z.coerce.date(),

    purpose: z.string().trim().min(1).max(255),
  })
  .superRefine((data, ctx) => {
    const now = new Date();
    const maxDate = new Date(now);
    maxDate.setDate(maxDate.getDate() + 30);

    // endAt phải lớn hơn startAt
    if (data.endAt <= data.startAt) {
      ctx.addIssue({
        code: "custom",
        path: ["endAt"],
        message: "End time must be after start time",
      });
    }

    // Không được đặt trong quá khứ
    if (data.startAt < now) {
      ctx.addIssue({
        code: "custom",
        path: ["startAt"],
        message: "Start time must be in the future",
      });
    }

    // Chỉ được đặt trong vòng 30 ngày
    if (data.startAt > maxDate) {
      ctx.addIssue({
        code: "custom",
        path: ["startAt"],
        message: "Booking is limited to within 30 days",
      });
    }
  });