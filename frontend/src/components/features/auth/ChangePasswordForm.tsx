import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  changePasswordSchema,
  type ChangePasswordFormData,
} from "@/schemas/auth.schema";
import { authService } from "@/services/auth.service";
import { FieldGroup } from "@/components/ui/field";
import { Field, FieldLabel, FieldDescription } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import axios from "axios";
import { getAuthErrorMessage } from "@/utils/getAuthErrorMessage";
import { Button } from "@/components/ui/button";
import { EyeOff, LockKeyhole, Eye } from "lucide-react";
import { toast } from "sonner";

export function ChangePasswordForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [visibleCurrentPassword, setVisibleCurrentPassword] = useState(false);
  const [visibleNewPassword, setVisibleNewPassword] = useState(false);
  const [visibleConfirmPassword, setVisibleConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
  });

  const onSubmit = async (data: ChangePasswordFormData) => {
    setError(null);
    setIsLoading(true);

    try {
      await authService.changePassword(data);

      reset();

      setVisibleCurrentPassword(false);
      setVisibleNewPassword(false);
      setVisibleConfirmPassword(false);

      toast.success("Đổi mật khẩu thành công!", {
        description: "Hệ thống đã cập nhật mật khẩu mới của bạn.",
      });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const errorMsg = getAuthErrorMessage(error.response?.data?.message);
        setError(errorMsg);
        toast.error(errorMsg || "Đổi mật khẩu thất bại");
      } else {
        setError("Đã xảy ra lỗi. Vui lòng thử lại");
        toast.error("Đã xảy ra lỗi. Vui lòng thử lại");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <FieldGroup>
        <div>
          <h3 className="text-lg font-semibold">Đổi mật khẩu</h3>

          <p className="mt-1 text-sm text-muted-foreground">
            Sử dụng mật khẩu mới để bảo vệ tài khoản của bạn.
          </p>
        </div>
        {/* currentPassword */}
        <Field>
          <FieldLabel htmlFor="currentPassword">Mật khẩu hiện tại</FieldLabel>
          <div className="relative flex items-center">
            <Input
              id="currentPassword"
              type={visibleCurrentPassword ? "text" : "password"}
              placeholder="Nhập mật khẩu hiện tại"
              {...register("currentPassword")}
              disabled={isLoading}
              className="pr-10"
            />

            <Button
              type="button"
              onClick={() => setVisibleCurrentPassword(!visibleCurrentPassword)}
              className="absolute right-2 h-full bg-transparent hover:bg-transparent text-gray-500 p-0"
            >
              {visibleCurrentPassword ? <EyeOff /> : <Eye />}
            </Button>
          </div>

          {errors.currentPassword && (
            <FieldDescription className="text-destructive">
              {errors.currentPassword.message}
            </FieldDescription>
          )}
        </Field>
        {/* newPassword */}
        <Field>
          <FieldLabel htmlFor="newPassword">Mật khẩu mới</FieldLabel>
          <div className="relative flex items-center">
            <Input
              id="newPassword"
              type={visibleNewPassword ? "text" : "password"}
              placeholder="Nhập mật khẩu mới"
              {...register("newPassword")}
              disabled={isLoading}
              className="pr-10"
            />

            <Button
              type="button"
              onClick={() => setVisibleNewPassword(!visibleNewPassword)}
              className="absolute right-2 h-full bg-transparent hover:bg-transparent text-gray-500 p-0"
            >
              {visibleNewPassword ? <EyeOff /> : <Eye />}
            </Button>
          </div>

          {errors.newPassword && (
            <FieldDescription className="text-destructive">
              {errors.newPassword.message}
            </FieldDescription>
          )}
        </Field>
        {/* confirmPassword */}
        <Field>
          <FieldLabel htmlFor="confirmPassword">Xác nhận mật khẩu</FieldLabel>
          <div className="relative flex items-center">
            <Input
              id="confirmPassword"
              type={visibleConfirmPassword ? "text" : "password"}
              placeholder="Nhập lại mật khẩu mới"
              {...register("confirmPassword")}
              disabled={isLoading}
              className="pr-10"
            />

            <Button
              type="button"
              onClick={() => setVisibleConfirmPassword(!visibleConfirmPassword)}
              className="absolute right-2 h-full bg-transparent hover:bg-transparent text-gray-500 p-0"
            >
              {visibleConfirmPassword ? <EyeOff /> : <Eye />}
            </Button>
          </div>

          {errors.confirmPassword && (
            <FieldDescription className="text-destructive">
              {errors.confirmPassword.message}
            </FieldDescription>
          )}
        </Field>

        {error && (
          <FieldDescription className="text-destructive">
            {error}
          </FieldDescription>
        )}

        <Button type="submit" disabled={isLoading} className="ml-auto">
          <LockKeyhole />
          {isLoading ? "Đang đổi mật khẩu..." : "Đổi mật khẩu"}
        </Button>
      </FieldGroup>
    </form>
  );
}
