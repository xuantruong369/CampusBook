import { z } from "zod";

export const getAccountRequestsSchema = z.strictObject({
  page: z.coerce
    .number()
    .int("Trang phải là số nguyên")
    .min(1, "Trang phải là số nguyên dương")
    .default(1),
  limit: z.coerce
    .number()
    .int("Số lượng phải là số nguyên")
    .min(1, "Số lượng tối thiểu là 1")
    .max(100, "Số lượng tối đa là 100")
    .default(10),
  status: z
    .enum(["PENDING", "APPROVED", "REJECTED"] as const, {
      error: () => ({ message: "Trạng thái không hợp lệ" }),
    })
    .optional(),
  search: z
    .string()
    .transform((value) => value.trim())
    .optional()
    .transform((value) => value || undefined),
});

export type GetAccountRequestsInput = z.infer<typeof getAccountRequestsSchema>;
