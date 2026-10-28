// import { Button } from "@/components/ui/button";
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle,
// } from "@/components/ui/dialog";
// import { Label } from "@/components/ui/label";
// import { Textarea } from "@/components/ui/textarea";
// import type {
//   BookingItem,
//   RejectAccountRequestBody,
// } from "@/types/api/booking";

// interface Props {
//   open: boolean;
//   request: BookingItem | null;
//   reason: string;
//   validationError: string | null;
//   onOpenChange: (open: boolean) => void;
//   onReasonChange: (value: string) => void;
//   onConfirm: (id: string, rejectionReason: RejectAccountRequestBody) => void;
// }

// export function RejectBookingDialog({
//   open,
//   request,
//   reason,
//   validationError,
//   onOpenChange,
//   onReasonChange,
//   onConfirm,
// }: Props) {
//   return (
//     <Dialog open={open} onOpenChange={onOpenChange}>
//       <DialogContent>
//         <DialogHeader>
//           <DialogTitle>Từ chối yêu cầu đặt phòng</DialogTitle>
//           <DialogDescription>
//             {request
//               ? `Lý do từ chối yêu cầu của ${request.user.fullName}`
//               : ""}
//           </DialogDescription>
//         </DialogHeader>

//         <div>
//           <Label htmlFor="rejectionReason">
//             Lý do từ chối <span className="text-destructive">*</span>
//           </Label>

//           <Textarea
//             id="rejectionReason"
//             value={reason}
//             onChange={(event) => onReasonChange(event.target.value)}
//             placeholder="Nhập lý do từ chối..."
//             rows={4}
//             maxLength={1000}
//             aria-invalid={Boolean(validationError)}
//           />

//           <div className="flex items-center justify-between gap-3">
//             <p className="text-sm text-destructive">{validationError}</p>

//             <span className="shrink-0 text-xs text-muted-foreground">
//               {reason.length}/1000
//             </span>
//           </div>
//         </div>

//         <DialogFooter>
//           <Button variant="outline" onClick={() => onOpenChange(false)}>
//             hủy
//           </Button>
//           <Button
//             variant="destructive"
//             onClick={() => {
//               if (request) {
//                 onConfirm(request.id, {
//                   reason: reason.trim(),
//                 });
//               }
//             }}
//             disabled={!request}
//           >
//             Xác nhận từ chối
//           </Button>
//         </DialogFooter>
//       </DialogContent>
//     </Dialog>
//   );
// }

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type {
  BookingItem,
  RejectAccountRequestBody,
} from "@/types/api/booking";
import { AlertTriangle, UserRound } from "lucide-react";

interface Props {
  open: boolean;
  request: BookingItem | null;
  reason: string;
  validationError: string | null;
  onOpenChange: (open: boolean) => void;
  onReasonChange: (value: string) => void;
  onConfirm: (id: string, rejectionReason: RejectAccountRequestBody) => void;
}

export function RejectBookingDialog({
  open,
  request,
  reason,
  validationError,
  onOpenChange,
  onReasonChange,
  onConfirm,
}: Props) {
  const handleConfirm = () => {
    if (!request) return;

    onConfirm(request.id, {
      reason: reason.trim(),
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <div className="mb-2 flex size-12 items-center justify-center rounded-full bg-destructive/10">
            <AlertTriangle className="size-6 text-destructive" />
          </div>

          <DialogTitle className="text-xl">
            Từ chối yêu cầu đặt phòng
          </DialogTitle>

          <DialogDescription>
            Vui lòng cung cấp lý do từ chối để người đặt hiểu rõ quyết định của
            bạn.
          </DialogDescription>
        </DialogHeader>

        {request && (
          <div className="flex items-start gap-3 rounded-lg border bg-muted/30 p-4">
            <UserRound className="mt-0.5 size-5 shrink-0 text-muted-foreground" />

            <div className="min-w-0 flex-1">
              <p className="text-sm text-muted-foreground">Người yêu cầu</p>

              <p className="mt-1 font-medium">{request.user.fullName}</p>
            </div>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="rejectionReason">
            Lý do từ chối <span className="text-destructive">*</span>
          </Label>

          <Textarea
            id="rejectionReason"
            value={reason}
            onChange={(event) => onReasonChange(event.target.value)}
            placeholder="Ví dụ: Phòng đã được sử dụng trong khung giờ này..."
            rows={4}
            maxLength={1000}
            aria-invalid={Boolean(validationError)}
            aria-describedby={
              validationError ? "rejectionReason-error" : undefined
            }
            className="resize-y"
          />

          <div className="flex items-start justify-between gap-3">
            <p id="rejectionReason-error" className="text-sm text-destructive">
              {validationError}
            </p>

            <span className="shrink-0 text-xs text-muted-foreground">
              {reason.length}/1000
            </span>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            Hủy
          </Button>

          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirm}
            disabled={!request}
          >
            <AlertTriangle className="mr-2 size-4" />
            Xác nhận từ chối
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
