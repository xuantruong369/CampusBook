import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import type { BookingItem } from "@/types/api/booking";
import { CheckCircle2, CalendarDays, UserRound } from "lucide-react";

interface Props {
  open: boolean;
  request: BookingItem | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: (id: string) => void;
}

export function ApproveBookingDialog({
  open,
  request,
  onOpenChange,
  onConfirm,
}: Props) {
  const handleConfirm = () => {
    if (!request) return;

    onConfirm(request.id);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-primary/10">
            <CheckCircle2 className="size-6 text-primary" />
          </div>

          <DialogTitle className="text-xl">Xác nhận phê duyệt</DialogTitle>

          <DialogDescription>
            Bạn có chắc chắn muốn phê duyệt yêu cầu đặt phòng này không?
          </DialogDescription>
        </DialogHeader>

        {request && (
          <div className="space-y-4 rounded-lg border bg-muted/30 p-4">
            <div className="flex items-start gap-3">
              <UserRound className="mt-0.5 size-5 shrink-0 text-muted-foreground" />

              <div className="min-w-0 flex-1">
                <p className="text-sm text-muted-foreground">Người đặt</p>
                <p className="mt-1 font-medium">{request.user.fullName}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CalendarDays className="mt-0.5 size-5 shrink-0 text-muted-foreground" />

              <div className="min-w-0 flex-1">
                <p className="text-sm text-muted-foreground">
                  Trạng thái hiện tại
                </p>
                <div className="mt-1">
                  <Badge variant="outline">Chờ phê duyệt</Badge>
                </div>
              </div>
            </div>
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Hủy
          </Button>

          <Button type="button" onClick={handleConfirm} disabled={!request}>
            <CheckCircle2 className="mr-2 size-4" />
            Xác nhận phê duyệt
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
