import { z } from "zod";

const dateTimeSchema = z.coerce.date({
  error: () => ({ message: "Định dạng ngày giờ không hợp lệ" }),
});

export const availablesScheduleSchema = z
  .object({
    startAt: dateTimeSchema.optional().or(z.literal("")),
    endAt: dateTimeSchema.optional().or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    const start = data.startAt instanceof Date ? data.startAt : null;
    const end = data.endAt instanceof Date ? data.endAt : null;

    if (start && end) {
      if (start >= end) {
        ctx.addIssue({
          code: "custom",
          path: ["endAt"],
          message: "Thời gian kết thúc phải lớn hơn thời gian bắt đầu",
        });
        return;
      }

      const durationMs = end.getTime() - start.getTime();
      const maxDurationMs = 24 * 60 * 60 * 1000;

      if (durationMs > maxDurationMs) {
        ctx.addIssue({
          code: "custom",
          path: ["endAt"],
          message: "Khoảng thời gian yêu cầu không được vượt quá 24 giờ",
        });
      }
    }
  });

export type AvailablesScheduleInput = z.infer<typeof availablesScheduleSchema>;
