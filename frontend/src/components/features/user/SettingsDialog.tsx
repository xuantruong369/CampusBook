import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

interface SettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Cài đặt</DialogTitle>
          <DialogDescription>
            Tùy chỉnh giao diện CampusBook theo sở thích của bạn.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-[180px_1fr]">
          <aside className="flex flex-col gap-1 border-b pb-3 sm:border-b-0 sm:border-r sm:pb-0 sm:pr-4">
            <Button variant="secondary" className="justify-start">
              <Monitor />
              Giao diện
            </Button>
          </aside>

          <section className="space-y-5">
            <div>
              <h3 className="text-lg font-semibold">Giao diện</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Chọn chế độ sáng hoặc tối cho toàn bộ ứng dụng.
              </p>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-lg border p-4">
              <div className="flex items-center gap-3">
                {isDark ? (
                  <Moon className="size-5" />
                ) : (
                  <Sun className="size-5" />
                )}

                <div>
                  <p className="font-medium">Chế độ tối</p>
                  <p className="text-sm text-muted-foreground">
                    {isDark ? "Đang bật" : "Đang tắt"}
                  </p>
                </div>
              </div>

              <Switch
                checked={isDark}
                disabled={!mounted}
                onCheckedChange={(checked) =>
                  setTheme(checked ? "dark" : "light")
                }
                aria-label="Bật hoặc tắt chế độ tối"
              />
            </div>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}
