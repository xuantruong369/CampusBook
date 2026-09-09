import { z } from "zod";

const dateRegex = /^\d{4}-\d{2}-\d{2}$/;

const isValidDate = (value) => {
  if (!dateRegex.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);

  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
};

export const getBookingStatisticsSchema = z
  .object({
    from: z
      .string()
      .regex(dateRegex, "Invalid date format")
      .refine(isValidDate, "Invalid date"),

    to: z
      .string()
      .regex(dateRegex, "Invalid date format")
      .refine(isValidDate, "Invalid date"),

    facilityId: z.uuid(),

    status: z.enum(["PENDING", "CONFIRMED", "REJECTED", "CANCELLED"]),
  })
  .partial()
  .superRefine((data, ctx) => {
    if (data.from && data.to && data.to < data.from) {
      ctx.addIssue({
        code: "custom",
        path: ["to"],
        message: "to must not be earlier than from",
      });
    }
  });
