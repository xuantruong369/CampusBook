import z from "zod";

export const roomCreateSchema = z.object({
  locationId: z.uuid({
    error: "Vui lòng chọn địa điểm hợp lệ",
  }),

  floorId: z
    .uuid({
      error: "Tầng không hợp lệ",
    })
    .nullable()
    .optional(),

  code: z
    .string()
    .min(1, { error: "Vui lòng nhập mã phòng" })
    .max(30, { error: "Mã phòng không được vượt quá 30 ký tự" })
    .refine((value) => value.trim().length > 0, {
      error: "Mã phòng không được để trống",
    }),

  name: z
    .string()
    .min(1, { error: "Vui lòng nhập tên phòng" })
    .max(100, { error: "Tên phòng không được vượt quá 100 ký tự" })
    .refine((value) => value.trim().length > 0, {
      error: "Tên phòng không được để trống",
    }),

  type: z.enum(
    [
      "CLASSROOM",
      "LAB",
      "HALL",
      "FOOTBALL_FIELD",
      "BADMINTON_COURT",
      "BASKETBALL_COURT",
      "OTHER",
    ],
    {
      error: "Vui lòng chọn loại phòng",
    },
  ),

  capacity: z
    .number({
      error: "Sức chứa phải là một số",
    })
    .int({ error: "Sức chứa phải là số nguyên" })
    .positive({ error: "Sức chứa phải lớn hơn 0" })
    .nullable()
    .optional(),

  bookingType: z
    .enum(["AUTO", "APPROVAL"], {
      error: "Vui lòng chọn hình thức đặt phòng",
    })
    .optional(),

  description: z.string().nullable().optional(),
});

export type RoomCreateInput = z.infer<typeof roomCreateSchema>;

export const roomUpdateSchema = z.object({
  locationId: z
    .uuid({
      error: "Địa điểm không hợp lệ",
    })
    .optional(),

  floorId: z
    .uuid({
      error: "Tầng không hợp lệ",
    })
    .nullable()
    .optional(),

  code: z
    .string()
    .max(30, { error: "Mã phòng không được vượt quá 30 ký tự" })
    .refine((value) => value.trim().length > 0, {
      error: "Mã phòng không được để trống",
    })
    .optional(),

  name: z
    .string()
    .max(100, { error: "Tên phòng không được vượt quá 100 ký tự" })
    .refine((value) => value.trim().length > 0, {
      error: "Tên phòng không được để trống",
    })
    .optional(),

  type: z
    .enum(
      [
        "CLASSROOM",
        "LAB",
        "HALL",
        "FOOTBALL_FIELD",
        "BADMINTON_COURT",
        "BASKETBALL_COURT",
        "OTHER",
      ],
      {
        error: "Loại phòng không hợp lệ",
      },
    )
    .optional(),

  capacity: z
    .number({
      error: "Sức chứa phải là một số",
    })
    .int({ error: "Sức chứa phải là số nguyên" })
    .positive({ error: "Sức chứa phải lớn hơn 0" })
    .nullable()
    .optional(),

  bookingType: z
    .enum(["AUTO", "APPROVAL"], {
      error: "Hình thức đặt phòng không hợp lệ",
    })
    .optional(),

  status: z
    .enum(["ACTIVE", "MAINTENANCE", "INACTIVE"], {
      error: "Trạng thái phòng không hợp lệ",
    })
    .optional(),

  description: z.string().nullable().optional(),
});

export type RoomUpdateInput = z.infer<typeof roomUpdateSchema>;
