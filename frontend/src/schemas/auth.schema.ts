import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Email không hợp lệ"),
  password: z
    .string()
    .min(8, "Mật khẩu phải có ít nhất 8 ký tự")
    .max(100, "Mật khẩu không được vượt quá 100 ký tự")
    .regex(
      /^[A-Za-z0-9_]{8,100}$/,
      "Mật khẩu chỉ được chứa chữ cái, số và dấu gạch dưới",
    ),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const requestAccountSchema = z.object({
  employeeCode: z
    .string()
    .min(1, "Mã cán bộ là bắt buộc")
    .max(20, "Mã cán bộ không được vượt quá 20 ký tự")
    .refine((value) => value.trim().length > 0, {
      message: "Mã cán bộ không được chỉ chứa khoảng trắng",
    }),

  fullName: z
    .string()
    .min(1, "Họ và tên là bắt buộc")
    .max(100, "Họ và tên không được vượt quá 100 ký tự")
    .refine((value) => value.trim().length > 0, {
      message: "Họ và tên không được chỉ chứa khoảng trắng",
    }),

  email: z
    .email("Email không hợp lệ")
    .min(1, "Email là bắt buộc")
    .max(255, "Email không được vượt quá 255 ký tự")
    .refine((value) => value === value.trim(), {
      message: "Email không được có khoảng trắng ổ đầu hoặc cuối",
    }),

  phone: z
    .string()
    .max(20, "Số điện thoại không được vượt quá 20 ký tự")
    .refine((value) => value.trim().length > 0, {
      message: "Số điện thoại không được chỉ chứa khoảng trắng",
    })
    .optional(),

  department: z
    .string()
    .max(100, "Khoa / Bộ môn không được vượt quá 100 ký tự")
    .refine((value) => value.trim().length > 0, {
      message: "Khoa / Bộ môn không được chỉ chứa khoảng trắng",
    })
    .optional(),
});

export type RequestAccountFormValues = z.infer<typeof requestAccountSchema>;

const passwordSchema = z
  .string()
  .min(8, "Mật khẩu phải có ít nhất 8 ký tự")
  .max(100, "Mật khẩu không được vượt quá 100 ký tự")
  .regex(
    /^[a-zA-Z0-9_]+$/,
    "Mật khẩu chỉ được chứa chữ cái, chữ số và dấu gạch dưới (_)",
  );

export const changePasswordSchema = z
  .object({
    currentPassword: passwordSchema,
    newPassword: passwordSchema,
    confirmPassword: passwordSchema,
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "Mật khẩu mới phải khác với mật khẩu hiện tại",
    path: ["newPassword"],
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Mật khẩu xác nhận không trùng khớp",
    path: ["confirmPassword"],
  });

export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;

export const updateMeSchema = z.object({
  fullName: z
    .string()
    .min(1, "Họ và tên là bắt buộc")
    .max(100, "Họ và tên không được vượt quá 100 ký tự")
    .refine((value) => value.trim().length > 0, {
      message: "Họ và tên không được chỉ chứa khoảng trắng",
    })
    .optional(),

  email: z
    .email("Email không hợp lệ")
    .min(1, "Email là bắt buộc")
    .max(255, "Email không được vượt quá 255 ký tự")
    .refine((value) => value === value.trim(), {
      message: "Email không được có khoảng trắng ổ đầu hoặc cuối",
    })
    .optional(),

  phone: z
    .string()
    .max(20, "Số điện thoại không được vượt quá 20 ký tự")
    .refine((value) => value.trim().length > 0, {
      message: "Số điện thoại không được chỉ chứa khoảng trắng",
    })
    .optional(),

  department: z
    .string()
    .max(100, "Khoa / Bộ môn không được vượt quá 100 ký tự")
    .refine((value) => value.trim().length > 0, {
      message: "Khoa / Bộ môn không được chỉ chứa khoảng trắng",
    })
    .optional(),
});

export type UpdateMeFormValues = z.infer<typeof updateMeSchema>;
