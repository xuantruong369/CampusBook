import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Pencil, X, Save } from "lucide-react";

interface Profile {
  employeeCode: string;
  fullName: string;
  email: string;
  phone: string;
  department: string;
}

const initialProfile: Profile = {
  employeeCode: "GV001",
  fullName: "Nguyễn Văn A",
  email: "example@university.edu.vn",
  phone: "0901234567",
  department: "Công nghệ thông tin",
};

export function ProfileSection() {
  const [profile, setProfile] = useState(initialProfile);
  const [form, setForm] = useState(initialProfile);
  const [isEditing, setIsEditing] = useState(false);

  const handleCancel = () => {
    setForm(profile);
    setIsEditing(false);
  };

  const handleChange = (field: keyof Profile, value: string) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSave = () => {
    setProfile(form);
    setIsEditing(false);
  };

  const fields: {
    name: keyof Profile;
    label: string;
  }[] = [
    { name: "employeeCode", label: "Mã cán bộ" },
    { name: "fullName", label: "Họ và tên" },
    { name: "email", label: "Email" },
    { name: "phone", label: "Số điện thoại" },
    { name: "department", label: "Khoa / Phòng ban" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold">Thông tin tài khoản</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Xem và cập nhật thông tin cá nhân.
          </p>
        </div>

        {!isEditing && (
          <Button onClick={() => setIsEditing(true)}>
            <Pencil />
            Chỉnh sửa
          </Button>
        )}
      </div>

      <div className="grid gap-4">
        {fields.map((field) => (
          <div key={field.name} className="space-y-2">
            <Label htmlFor={field.name}>{field.label}</Label>

            <Input
              id={field.name}
              value={form[field.name]}
              readOnly={!isEditing || field.name === "employeeCode"}
              onChange={(event) => handleChange(field.name, event.target.value)}
              className={
                !isEditing || field.name === "employeeCode" ? "bg-muted" : ""
              }
            />
          </div>
        ))}
      </div>

      {isEditing && (
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={handleCancel}>
            <X />
            Hủy
          </Button>

          <Button onClick={handleSave}>
            <Save />
            Lưu thay đổi
          </Button>
        </div>
      )}
    </div>
  );
}
