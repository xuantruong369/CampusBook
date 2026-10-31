import { z } from "zod";

export const updateUserProfileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, "Full name is required")
    .max(100, "Full name must not exceed 100 characters")
    .optional(),

  email: z
    .email("Invalid email format")
    .max(255, "Email must not exceed 255 characters")
    .refine(
      (value) => value === value.trim(),
      "Email must not contain leading or trailing whitespace",
    )
    .transform((value) => value.toLowerCase())
    .optional(),

  phone: z
    .string()
    .trim()
    .min(1, "Phone must not contain only whitespace")
    .max(20, "Phone must not exceed 20 characters")
    .optional()
    .nullable(),

  department: z
    .string()
    .trim()
    .min(1, "Department must not contain only whitespace")
    .max(100, "Department must not exceed 100 characters")
    .optional()
    .nullable(),
});
