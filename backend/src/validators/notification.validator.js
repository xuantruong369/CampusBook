import { z } from "zod";

const booleanQuery = z.preprocess((value) => {
  if (value === undefined) {
    return undefined;
  }

  if (value === "true") {
    return true;
  }

  if (value === "false") {
    return false;
  }

  return value;
}, z.boolean());

export const getNotificationsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(20),

  isRead: booleanQuery.default(false),

  type: z
    .enum([
      "BOOKING_APPROVED",
      "BOOKING_REJECTED",
      "BOOKING_CANCELLED",
      "ACCOUNT_APPROVED",
      "ACCOUNT_REJECTED",
      "ACCOUNT_REQUESTED",
    ])
    .optional(),
});

export const markNotificationAsReadSchema = z.object({
  id: z.uuid(),
});
