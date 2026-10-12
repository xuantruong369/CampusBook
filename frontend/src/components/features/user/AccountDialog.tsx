import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { UserRound, LockKeyhole } from "lucide-react";
import { ProfileSection } from "./ProfileSection";
import { ChangePasswordSection } from "./ChangePasswordSection";

type AccountSection = "profile" | "password";

interface AccountDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AccountDialog({ open, onOpenChange }: AccountDialogProps) {
  const [activeSection, setActiveSection] = useState<AccountSection>("profile");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Tài khoản của tôi</DialogTitle>
          <DialogDescription>
            Quản lý thông tin tài khoản và mật khẩu.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-[200px_1fr]">
          <aside className="flex flex-col gap-1 border-b pb-3 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-4">
            <Button
              variant={activeSection === "profile" ? "secondary" : "ghost"}
              className="justify-start"
              onClick={() => setActiveSection("profile")}
            >
              <UserRound />
              Thông tin tài khoản
            </Button>

            <Button
              variant={activeSection === "password" ? "secondary" : "ghost"}
              className="justify-start"
              onClick={() => setActiveSection("password")}
            >
              <LockKeyhole />
              Đổi mật khẩu
            </Button>
          </aside>

          <section className="min-w-0">
            {activeSection === "profile" ? (
              <ProfileSection />
            ) : (
              <ChangePasswordSection />
            )}
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
