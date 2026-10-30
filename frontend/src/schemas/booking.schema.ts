import { z } from "zod";

const dateTimeSchema = z.coerce.date({
  error: () => ({ message: "Định dạng ngày tháng không hợp lệ" }),
});

export const createBookingSchema = z
  .object({
    facilityId: z.uuid({ message: "ID cơ sở không hợp lệ" }),
    startAt: dateTimeSchema,
    endAt: dateTimeSchema,
    purpose: z
      .string()
      .trim()
      .min(1, { message: "Mục đích đặt lịch không được để trống" })
      .max(255, { message: "Mục địch đặt lịch không được quá 255 ký tự" }),
  })
  .superRefine((data, ctx) => {
    const now = new Date();

    if (data.endAt <= data.startAt) {
      ctx.addIssue({
        code: "custom",
        path: ["endAt"],
        message: "Thời gian kết thúc phải lơn hơn thời gian bắt đầu",
      });
    }

    if (data.startAt < now) {
      ctx.addIssue({
        code: "custom",
        path: ["startAt"],
        message: "Thời gian bắt đầu không được ở trong quá khứ ",
      });
    }

    const maxDate = new Date(now);
    maxDate.setDate(maxDate.getDate() + 30);
    if (data.startAt > maxDate) {
      ctx.addIssue({
        code: "custom",
        path: ["startAt"],
        message: "Thời gian bắt đầu phải nằm trong vòng 30 ngày kể từ hôm nay",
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
        message: "Thời gian bắt đầu và kết thúc phải trong cùng một ngày",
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
        message: "Thời gian bắt đầu phải nằm trong khoảng từ 07:00 đến 21:30",
      });
    }

    if (endMinutes < openingMinutes || endMinutes > closingMinutes) {
      ctx.addIssue({
        code: "custom",
        path: ["endAt"],
        message: "Thời gian kết thúc phải nằm trong khoảng từ 07:00 đến 21:30",
      });
    }
  });

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
