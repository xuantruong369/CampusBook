import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { requestAccountSchema, type RequestAccountFormValues } from "@/schemas";
import { authService } from "@/services/auth.service";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { ROUTES } from "@/constants";
import { getAuthErrorMessage } from "@/utils/getAuthErrorMessage";
import { CheckCircle2, Mail } from "lucide-react";

export function RequestAccountForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successEmail, setSuccessEmail] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RequestAccountFormValues>({
    resolver: zodResolver(requestAccountSchema),
  });

  const onSubmit = async (data: RequestAccountFormValues) => {
    setError(null);
    setIsLoading(true);

    try {
      await authService.requestAccount(data);
      setSuccessEmail(data.email);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setError(getAuthErrorMessage(error.response?.data?.message));
      } else {
        setError("Đã xảy ra lỗi. Vui lòng thử lại");
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (successEmail) {
    return (
      <Card className="mx-auto w-full max-w-xl overflow-hidden">
        <CardContent className="flex flex-col items-center gap-6 p-6 text-center md:p-10">
          <div className="flex size-16 items-center justify-center rounded-full bg-green-100 text-green-700">
            <CheckCircle2 aria-hidden="true" className="size-9" />
          </div>

          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-bold">Gửi yêu cầu thành công</h1>
            <p className="text-muted-foreground">
              Yêu cầu cấp tài khoản của bạn đã được gửi đến Admin để xem xét.
            </p>
          </div>

          <div className="w-full rounded-lg border bg-muted/40 p-4 text-left">
            <div className="flex items-start gap-3">
              <Mail
                aria-hidden="true"
                className="mt-0.5 size-5 shrink-0 text-primary"
              />
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">
                  Kết quả xử lý sẽ được gửi đến email:
                </p>
                <p className="mt-1 break-all font-medium">{successEmail}</p>
              </div>
            </div>
          </div>

          <p className="text-sm text-muted-foreground">
            Vui lòng kiểm tra hộp thư đến và thư mục thư rác sau khi Admin xử
            lý yêu cầu.
          </p>

          <Button className="w-full" render={<Link to={ROUTES.LOGIN} />}>
            Quay lại đăng nhập
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mx-auto w-full max-w-3xl overflow-hidden p-0">
      <CardContent className="p-0">
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 md:p-8">
          <FieldGroup>
            <div className="flex flex-col items-center gap-2 text-center">
              <h1 className="text-2xl font-bold">Yêu cầu cấp tài khoản</h1>
              <p className="text-balance text-muted-foreground">
                Điền thông tin để gửi yêu cầu cấp tài khoản CampusBook
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="employeeCode">Mã cán bộ</FieldLabel>
                <Input
                  id="employeeCode"
                  placeholder="GV001"
                  {...register("employeeCode")}
                  disabled={isLoading}
                />
                {errors.employeeCode && (
                  <FieldDescription className="text-destructive">
                    {errors.employeeCode.message}
                  </FieldDescription>
                )}
              </Field>

              <Field>
                <FieldLabel htmlFor="fullName">Họ và tên</FieldLabel>
                <Input
                  id="fullName"
                  placeholder="Nguyễn Văn A"
                  {...register("fullName")}
                  disabled={isLoading}
                />
                {errors.fullName && (
                  <FieldDescription className="text-destructive">
                    {errors.fullName.message}
                  </FieldDescription>
                )}
              </Field>

              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  placeholder="nguyenvana@utc.edu.vn"
                  {...register("email")}
                  disabled={isLoading}
                />
                {errors.email && (
                  <FieldDescription className="text-destructive">
                    {errors.email.message}
                  </FieldDescription>
                )}
              </Field>

              <Field>
                <FieldLabel htmlFor="phone">Số điện thoại</FieldLabel>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="0901234567"
                  {...register("phone")}
                  disabled={isLoading}
                />
                {errors.phone && (
                  <FieldDescription className="text-destructive">
                    {errors.phone.message}
                  </FieldDescription>
                )}
              </Field>

              <Field className="md:col-span-2">
                <FieldLabel htmlFor="department">Khoa / Bộ môn</FieldLabel>
                <Input
                  id="department"
                  placeholder="Khoa Công nghệ thông tin"
                  {...register("department")}
                  disabled={isLoading}
                />
                {errors.department && (
                  <FieldDescription className="text-destructive">
                    {errors.department.message}
                  </FieldDescription>
                )}
              </Field>
            </div>

            {error && (
              <FieldDescription className="text-center text-destructive">
                {error}
              </FieldDescription>
            )}

            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading ? "Đang gửi yêu cầu..." : "Gửi yêu cầu cấp tài khoản"}
            </Button>

            <FieldDescription className="text-center">
              Đã có tài khoản?{" "}
              <Link to={ROUTES.LOGIN} className="underline underline-offset-4">
                Đăng nhập
              </Link>
            </FieldDescription>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  );
}
