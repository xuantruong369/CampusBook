import { useState } from "react";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

type PasswordField = keyof PasswordForm;

const initialForm: PasswordForm = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

const passwordFields: {
  name: PasswordField;
  label: string;
  placeholder: string;
}[] = [
  {
    name: "currentPassword",
    label: "Mật khẩu hiện tại",
    placeholder: "Nhập mật khẩu hiện tại",
  },
  {
    name: "newPassword",
    label: "Mật khẩu mới",
    placeholder: "Nhập mật khẩu mới",
  },
  {
    name: "confirmPassword",
    label: "Xác nhận mật khẩu mới",
    placeholder: "Nhập lại mật khẩu mới",
  },
];

export function ChangePasswordSection() {
  const [form, setForm] = useState<PasswordForm>(initialForm);
  const [visibleFields, setVisibleFields] = useState<
    Partial<Record<PasswordField, boolean>>
  >({});
  const [errors, setErrors] = useState<Partial<Record<PasswordField, string>>>(
    {},
  );
  const [successMessage, setSuccessMessage] = useState("");

  const handleChange = (field: PasswordField, value: string) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setErrors((current) => ({
      ...current,
      [field]: undefined,
    }));

    setSuccessMessage("");
  };

  const validate = () => {
    const nextErrors: Partial<Record<PasswordField, string>> = {};

    if (!form.currentPassword) {
      nextErrors.currentPassword = "Vui lòng nhập mật khẩu hiện tại.";
    }

    if (!form.newPassword) {
      nextErrors.newPassword = "Vui lòng nhập mật khẩu mới.";
    } else if (form.newPassword.length < 8) {
      nextErrors.newPassword = "Mật khẩu mới phải có ít nhất 8 ký tự.";
    } else if (form.newPassword === form.currentPassword) {
      nextErrors.newPassword = "Mật khẩu mới phải khác mật khẩu hiện tại.";
    }

    if (!form.confirmPassword) {
      nextErrors.confirmPassword = "Vui lòng xác nhận mật khẩu mới.";
    } else if (form.confirmPassword !== form.newPassword) {
      nextErrors.confirmPassword = "Mật khẩu xác nhận không khớp.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validate()) return;

    setSuccessMessage(
      "Dữ liệu hợp lệ. Chưa gửi yêu cầu đổi mật khẩu đến máy chủ.",
    );
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <h3 className="text-lg font-semibold">Đổi mật khẩu</h3>

        <p className="mt-1 text-sm text-muted-foreground">
          Sử dụng mật khẩu mới để bảo vệ tài khoản của bạn.
        </p>
      </div>

      <div className="space-y-4">
        {passwordFields.map((field) => {
          const visible = visibleFields[field.name];

          return (
            <div key={field.name} className="space-y-2">
              <Label htmlFor={field.name}>{field.label}</Label>

              <div className="relative">
                <Input
                  id={field.name}
                  type={visible ? "text" : "password"}
                  autoComplete={
                    field.name === "currentPassword"
                      ? "current-password"
                      : "new-password"
                  }
                  placeholder={field.placeholder}
                  value={form[field.name]}
                  onChange={(event) =>
                    handleChange(field.name, event.target.value)
                  }
                  aria-invalid={Boolean(errors[field.name])}
                  className="pr-10"
                />

                <button
                  type="button"
                  onClick={() =>
                    setVisibleFields((current) => ({
                      ...current,
                      [field.name]: !current[field.name],
                    }))
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                >
                  {visible ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </button>
              </div>

              {errors[field.name] && (
                <p className="text-sm text-destructive">{errors[field.name]}</p>
              )}
            </div>
          );
        })}
      </div>

      {successMessage && (
        <p className="text-sm text-muted-foreground">{successMessage}</p>
      )}

      <div className="flex justify-end">
        <Button type="submit">
          <LockKeyhole />
          Đổi mật khẩu
        </Button>
      </div>
    </form>
  );
}
