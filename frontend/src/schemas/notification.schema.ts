import { z } from "zod";

const booleanQuery = z.preprocess(
  (value) => {
    if (value === undefined) return undefined;
    if (value === "true") return true;
    if (value === "false") return false;
    return value;
  },
  z.boolean({
    error: "Trạng thái đã đọc phải là true hoặc false",
  }),
);

export const getNotificationsSchema = z.object({
  page: z.coerce
    .number()
    .int("Số trang phải là số nguyên")
    .min(1, "Số trang tối thiểu là 1")
    .default(1),

  limit: z.coerce
    .number()
    .int("Giới hạn hiển thị phải là số nguyên")
    .min(1, "Giới hạn tối thiểu là 1 thông báo")
    .max(100, "Giới hạn tối đa là 100 thông báo")
    .default(20),

  isRead: booleanQuery,

  type: z
    .enum(
      [
        "BOOKING_APPROVED",
        "BOOKING_REJECTED",
        "BOOKING_CANCELLED",
        "ACCOUNT_APPROVED",
        "ACCOUNT_REJECTED",
        "ACCOUNT_REQUESTED",
      ] as const,
      { error: "Loại thông báo không hợp lệ" },
    )
    .optional(),
});

export type GetNotificationsInput = z.infer<typeof getNotificationsSchema>;
