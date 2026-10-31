import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type {
  AccountRequestItem,
  RejectAccountRequestBody,
} from "@/types/api/account-request";

interface Props {
  open: boolean;
  request: AccountRequestItem | null;
  reason: string;
  validationError: string | null;
  onOpenChange: (open: boolean) => void;
  onReasonChange: (value: string) => void;
  onConfirm: (id: string, rejectionReason: RejectAccountRequestBody) => void;
}

export function RejectAccountRequestDialog({
  open,
  request,
  reason,
  validationError,
  onOpenChange,
  onReasonChange,
  onConfirm,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Từ chối yêu cầu</DialogTitle>

          <DialogDescription>
            {request
              ? `Lý do từ chối yêu cầu của ${request.fullName} sẽ được lưu và gửi đến email người yêu cầu.`
              : "Lý do từ chối sẽ được lưu và gửi đến email người yêu cầu."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <Label htmlFor="rejectionReason">
            Lý do từ chối <span className="text-destructive">*</span>
          </Label>

          <Textarea
            id="rejectionReason"
            value={reason}
            onChange={(event) => onReasonChange(event.target.value)}
            placeholder="Nhập lý do từ chối..."
            rows={4}
            maxLength={1000}
            aria-invalid={Boolean(validationError)}
          />

          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-destructive">{validationError}</p>

            <span className="shrink-0 text-xs text-muted-foreground">
              {reason.length}/1000
            </span>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Hủy
          </Button>

          <Button
            variant="destructive"
            onClick={() => {
              if (request) {
                onConfirm(request.id, {
                  rejectionReason: reason.trim(),
                });
              }
            }}
            disabled={!request}
          >
            Xác nhận từ chối
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
