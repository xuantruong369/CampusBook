import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { loginSchema, type LoginFormData } from "@/schemas";
import { useLogin } from "@/hooks/useLogin";
import LoginImage from "@/assets/images/Login.svg";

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
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export function LoginForm() {
  const { login, isLoading, error } = useLogin();
  const [visiblePassword, setVisiblePassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    await login(data);
  };

  return (
    <div className="flex flex-col gap-6">
      <Card className="overflow-hidden p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          {/* Login form */}
          <form onSubmit={handleSubmit(onSubmit)} className="p-6 md:p-8">
            <FieldGroup>
              {/* Title */}
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-2xl font-bold">Chào mừng trở lại</h1>

                <p className="text-balance text-muted-foreground">
                  Đăng nhập vào tài khoản CampusBook của bạn
                </p>
              </div>

              {/* Email */}
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>

                <Input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  {...register("email")}
                  disabled={isLoading}
                />

                {errors.email && (
                  <FieldDescription className="text-destructive">
                    {errors.email.message}
                  </FieldDescription>
                )}
              </Field>

              {/* Password */}
              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Mật khẩu</FieldLabel>

                  <a
                    href="#"
                    className="ml-auto text-sm underline-offset-2 hover:underline"
                  >
                    Quên mật khẩu?
                  </a>
                </div>

                <div className="relative flex items-center">
                  <Input
                    id="password"
                    type={visiblePassword ? "text" : "password"}
                    {...register("password")}
                    disabled={isLoading}
                    className="pr-10"
                  />

                  <Button
                    type="button"
                    onClick={() => setVisiblePassword(!visiblePassword)}
                    className="absolute right-2 h-full bg-transparent hover:bg-transparent text-gray-500 p-0"
                  >
                    {visiblePassword ? <EyeOff /> : <Eye />}
                  </Button>
                </div>

                {errors.password && (
                  <FieldDescription className="text-destructive">
                    {errors.password.message}
                  </FieldDescription>
                )}
              </Field>

              {/* API error */}
              {error && (
                <FieldDescription className="text-center text-destructive">
                  {error}
                </FieldDescription>
              )}

              {/* Login button */}
              <Field>
                <Button type="submit" disabled={isLoading} className="w-full">
                  {isLoading ? "Đang đăng nhập..." : "Đăng nhập"}
                </Button>
              </Field>

              {/* Register */}
              <FieldDescription className="text-center">
                Chưa có tài khoản?{" "}
                <Link
                  to={ROUTES.REQUEST_ACCOUNT}
                  className="underline underline-offset-4"
                >
                  Đăng ký
                </Link>
              </FieldDescription>
            </FieldGroup>
          </form>

          {/* Image */}
          <div className="relative hidden bg-muted md:block">
            <img
              src={LoginImage}
              alt="CampusBook"
              className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
            />
          </div>
        </CardContent>
      </Card>

      {/* Terms */}
      <FieldDescription className="px-6 text-center">
        Bằng việc tiếp tục, bạn đồng ý với{" "}
        <a href="#" className="underline underline-offset-4">
          Điều khoản dịch vụ
        </a>{" "}
        và{" "}
        <a href="#" className="underline underline-offset-4">
          Chính sách bảo mật
        </a>
        .
      </FieldDescription>
    </div>
  );
}
