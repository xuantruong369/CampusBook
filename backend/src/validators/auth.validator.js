import z from "zod";

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(100, "Password must not exceed 100 characters")
  .regex(
    /^[a-zA-Z0-9_]+$/,
    "Password can only contain letters, numbers, and underscores",
  );

export const loginSchema = z.object({
  email: z
    .email()
    .toLowerCase()
    .max(255, "Email must not exceed 255 characters"),
  password: passwordSchema,
});

export const requestAccountSchema = z.object({
  employeeCode: z
    .string()
    .trim()
    .min(1, "Employee code is required")
    .max(20, "Employee code must not exceed 20 characters"),

  fullName: z
    .string()
    .trim()
    .min(1, "Full name is required")
    .max(100, "Full name must not exceed 100 characters"),

  email: z
    .email("Invalid email format")
    .max(255, "Email must not exceed 255 characters")
    .refine(
      (value) => value === value.trim(),
      "Email must not contain leading or trailing whitespace",
    )
    .transform((value) => value.toLowerCase()),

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

export const changePasswordSchema = z
  .object({
    currentPassword: passwordSchema,
    newPassword: passwordSchema,
    confirmPassword: passwordSchema,
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "New password must be different from current password",
    path: ["newPassword"],
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
