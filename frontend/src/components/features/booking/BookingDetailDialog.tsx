import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import type { BookingDetailData } from "@/types/api/booking";
import { bookingStatusConfig } from "@/types/components";
import {
  Loader2,
  UserRound,
  Building2,
  CalendarDays,
  ClipboardList,
} from "lucide-react";

interface Props {
  open: boolean;
  request: BookingDetailData | null;
  isLoading: boolean;
  error: string | null;

  onOpenChange: (open: boolean) => void;
  onApprove: () => void;
  onReject: () => void;
}

export function BookingDetailDialog({
  open,
  request,
  isLoading,
  error,
  onOpenChange,
  onApprove,
  onReject,
}: Props) {
  const formatDate = (date: string) =>
    new Date(date).toLocaleString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader className="border-b pb-4">
          <DialogTitle className="text-xl font-semibold">
            Chi tiết yêu cầu đặt phòng
          </DialogTitle>
          <DialogDescription>
            Xem thông tin người đặt, phòng và thời gian sử dụng.
          </DialogDescription>
        </DialogHeader>

        {isLoading && (
          <div className="flex min-h-52 flex-col items-center justify-center gap-3">
            <Loader2 className="size-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">Đang tải dữ liệu...</p>
          </div>
        )}

        {!isLoading && error && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            {error}
          </div>
        )}

        {!isLoading && !error && request && (
          <div className="space-y-5 py-2">
            {/* Trạng thái yêu cầu */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/30 p-4">
              <div>
                <p className="text-sm text-muted-foreground">Mã yêu cầu</p>
                <p className="mt-1 font-medium">#{request.id}</p>
              </div>

              <Badge variant="outline" className="px-3 py-1">
                {bookingStatusConfig[request.status].label}
              </Badge>
            </div>

            {/* Thông tin người đặt */}
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <UserRound className="size-5 text-primary" />
                <h3 className="font-semibold">Thông tin người đặt</h3>
              </div>

              <div className="grid gap-4 rounded-lg border p-4 sm:grid-cols-2">
                <div>
                  <p className="text-sm text-muted-foreground">Họ và tên</p>
                  <p className="mt-1 font-medium">{request.user.fullName}</p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Mã nhân viên</p>
                  <p className="mt-1 font-medium">
                    {request.user.employeeCode}
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <p className="text-sm text-muted-foreground">Phòng ban</p>
                  <p className="mt-1 font-medium">{request.user.department}</p>
                </div>
              </div>
            </section>

            {/* Thông tin phòng */}
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <Building2 className="size-5 text-primary" />
                <h3 className="font-semibold">Thông tin phòng</h3>
              </div>

              <div className="grid gap-4 rounded-lg border p-4 sm:grid-cols-2">
                <div>
                  <p className="text-sm text-muted-foreground">Tên phòng</p>
                  <p className="mt-1 font-medium">{request.facility.name}</p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Sức chứa</p>
                  <p className="mt-1 font-medium">
                    {request.facility.capacity} người
                  </p>
                </div>
              </div>
            </section>

            {/* Thời gian đặt phòng */}
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <CalendarDays className="size-5 text-primary" />
                <h3 className="font-semibold">Thời gian sử dụng</h3>
              </div>

              <div className="grid gap-4 rounded-lg border p-4 sm:grid-cols-2">
                <div>
                  <p className="text-sm text-muted-foreground">Bắt đầu</p>
                  <p className="mt-1 font-medium">
                    {formatDate(request.startAt)}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground">Kết thúc</p>
                  <p className="mt-1 font-medium">
                    {formatDate(request.endAt)}
                  </p>
                </div>
              </div>
            </section>

            {/* Mục đích đặt phòng */}
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <ClipboardList className="size-5 text-primary" />
                <h3 className="font-semibold">Mục đích sử dụng</h3>
              </div>

              <div className="rounded-lg border p-4">
                <p className="text-sm leading-6">{request.purpose}</p>
              </div>
            </section>

            {/* Lý do từ chối */}
            {request.status === "REJECTED" && request.rejectionReason && (
              <section className="space-y-2 rounded-lg border border-destructive/30 bg-destructive/5 p-4">
                <h3 className="font-semibold text-destructive">
                  Lý do từ chối
                </h3>
                <p className="text-sm leading-6">{request.rejectionReason}</p>
              </section>
            )}

            {/* Nút hành động */}
            <div className="flex flex-col-reverse gap-2 border-t pt-4 sm:flex-row sm:justify-end">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Đóng
              </Button>

              {request.status === "PENDING" && (
                <>
                  <Button variant="destructive" onClick={onReject}>
                    Từ chối
                  </Button>

                  <Button onClick={onApprove}>Duyệt đơn</Button>
                </>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
