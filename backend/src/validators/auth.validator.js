import z from "zod";

export const loginSchema = z.object({
  email: z
    .email()
    .toLowerCase()
    .max(255, "Email must not exceed 255 characters"),
  password: z
    .string()
    .min(8)
    .max(100)
    .regex(
      /^[a-zA-Z0-9_]+$/,
      "password chỉ được chứa chữ cái, chữ số và dấu gạch dưới",
    ),
});
