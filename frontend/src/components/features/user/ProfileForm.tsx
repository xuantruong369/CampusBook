import { useUpdateMe } from "@/hooks/useUpdateMe";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateMeSchema, type UpdateMeFormValues } from "@/schemas/auth.schema";
import type { UpdateMeRequest } from "@/types/api/auth";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/stores/auth.store";
import { useState } from "react";
import { Pencil, Save, X } from "lucide-react";
import { toast } from "sonner";

export function ProfileForm() {
  const { updateMe, isLoading, error } = useUpdateMe();
  const user = useAuthStore((state) => state.user);
  const [isEditing, setIsEditing] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UpdateMeFormValues>({
    resolver: zodResolver(updateMeSchema),
    values: {
      fullName: user?.fullName ?? "",
      email: user?.email ?? "",
      phone: user?.phone ?? "",
      department: user?.department ?? "",
    },
  });

  const onSubmit = async (data: UpdateMeRequest) => {
    const changedData: Partial<UpdateMeFormValues> = {};

    // So sánh và chỉ lấy các giá trị đã thay đổi
    if (data.fullName?.trim() !== user?.fullName)
      changedData.fullName = data.fullName?.trim();
    if (data.email?.trim() !== user?.email)
      changedData.email = data.email?.trim();
    if (data.phone?.trim() !== user?.phone)
      changedData.phone = data.phone?.trim();
    if (data.department?.trim() !== user?.department)
      changedData.department = data.department?.trim();

    // Kiểm tra nếu không có gì thay đổi thì không gọi API
    if (Object.keys(changedData).length === 0) {
      toast.info("Không có thông tin nào thay đổi");
      return;
    }
    await updateMe(data).then(() => {
      setIsEditing(false);
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <FieldGroup>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold">Thông tin tài khoản</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Xem và cập nhật thông tin cá nhân.
            </p>
          </div>

          {!isEditing && (
            <Button onClick={() => setIsEditing(true)} type="button">
              <Pencil />
              Chỉnh sửa
            </Button>
          )}
        </div>
        {/* employeeCode */}
        <Field>
          <FieldLabel htmlFor="employeeCode">Mã cán bộ</FieldLabel>
          <Input
            id="employeeCode"
            type="text"
            value={user?.employeeCode ?? ""}
            readOnly
          />
        </Field>
        {/* fullName */}
        <Field>
          <FieldLabel htmlFor="fullName">Họ và tên</FieldLabel>
          <Input
            id="fullName"
            type="text"
            readOnly={!isEditing}
            placeholder="Nhập họ và tên"
            {...register("fullName")}
            disabled={isLoading}
          />
          {errors.fullName && (
            <FieldDescription className="text-destructive">
              {errors.fullName.message}
            </FieldDescription>
          )}
        </Field>
        {/* email */}
        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            type="email"
            readOnly={!isEditing}
            placeholder="Nhập email"
            {...register("email")}
            disabled={isLoading}
          />
          {errors.email && (
            <FieldDescription className="text-destructive">
              {errors.email.message}
            </FieldDescription>
          )}
        </Field>
        {/* phone */}
        <Field>
          <FieldLabel htmlFor="phone">Số điện thoại</FieldLabel>
          <Input
            id="phone"
            type="tel"
            readOnly={!isEditing}
            placeholder="Nhập số điện thoại"
            {...register("phone")}
            disabled={isLoading}
          />
          {errors.phone && (
            <FieldDescription className="text-destructive">
              {errors.phone.message}
            </FieldDescription>
          )}
        </Field>
        {/* department */}
        <Field>
          <FieldLabel htmlFor="department">Khoa / Bộ môn</FieldLabel>
          <Input
            id="department"
            type="text"
            readOnly={!isEditing}
            placeholder="Nhập khoa / bộ môn"
            {...register("department")}
            disabled={isLoading}
          />
          {errors.department && (
            <FieldDescription className="text-destructive">
              {errors.department.message}
            </FieldDescription>
          )}
        </Field>

        {error && (
          <FieldDescription className="text-center text-destructive">
            {error}
          </FieldDescription>
        )}

        {isEditing && (
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              type="button"
              onClick={() => setIsEditing(false)}
            >
              <X />
              Hủy
            </Button>

            <Button type="submit">
              <Save />
              {isLoading ? "Lưu thay đổi..." : "Lưu thay đổi"}
            </Button>
          </div>
        )}
      </FieldGroup>
    </form>
  );
}
