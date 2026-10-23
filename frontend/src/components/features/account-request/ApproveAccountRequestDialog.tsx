import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { AccountRequestDetailResponse } from "@/types/api/account-request";

interface Props {
  open: boolean;
  request: AccountRequestDetailResponse | null;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function ApproveAccountRequestDialog({
  open,
  request,
  onOpenChange,
  onConfirm,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Xác nhận phê duyệt</DialogTitle>

          <DialogDescription>
            {request
              ? `Tạo tài khoản cho ${request.fullName} và gửi thông tin đăng nhập đến ${request.email}?`
              : ""}
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Hủy
          </Button>

          <Button onClick={onConfirm} disabled={!request}>
            Xác nhận
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
