import { Check, Loader2, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDate } from "@/utils/formatDate";
import { statusConfig } from "@/types/components";
import type { AccountRequestDetailResponse } from "@/types/api/account-request";

interface Props {
  open: boolean;
  request: AccountRequestDetailResponse | null;
  isLoading: boolean;
  error: string | null;
  onOpenChange: (open: boolean) => void;
  onApprove: () => void;
  onReject: () => void;
}

export function AccountRequestDetailDialog({
  open,
  request,
  isLoading,
  error,
  onOpenChange,
  onApprove,
  onReject,
}: Props) {
  if (!request) return null;

  const status = statusConfig[request.status];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Chi tiết yêu cầu cấp tài khoản</DialogTitle>
          <DialogDescription>
            Thông tin người yêu cầu và trạng thái xử lý.
          </DialogDescription>
        </DialogHeader>

        {/* Đang tải dữ liệu */}
        {isLoading && (
          <div className="flex min-h-40 flex-col items-center justify-center gap-3">
            <Loader2 className="size-8 animate-spin text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Đang tải dữ liệu...</p>
          </div>
        )}

        {/* Lỗi khi gọi API */}
        {!isLoading && error && (
          <div className="rounded-md border border-destructive/30 p-4 text-sm text-destructive">
            {error}
          </div>
        )}

        {/* Chưa có dữ liệu */}
        {!isLoading && !error && !request && (
          <div className="py-8 text-center text-sm text-muted-foreground">
            Chưa có dữ liệu yêu cầu.
          </div>
        )}

        {/* Hiển thị dữ liệu */}
        {!isLoading && !error && request && (
          <div className="grid gap-4 py-2 sm:grid-cols-2">
            <div>
              <Label>Mã cán bộ</Label>
              <p className="mt-1 text-sm">{request.employeeCode}</p>
            </div>

            <div>
              <Label>Họ và tên</Label>
              <p className="mt-1 text-sm">{request.fullName}</p>
            </div>

            <div>
              <Label>Email</Label>
              <p className="mt-1 break-all text-sm">{request.email}</p>
            </div>

            <div>
              <Label>Số điện thoại</Label>
              <p className="mt-1 text-sm">{request.phone || "Chưa cập nhật"}</p>
            </div>

            <div>
              <Label>Khoa / Bộ môn</Label>
              <p className="mt-1 text-sm">
                {request.department || "Chưa cập nhật"}
              </p>
            </div>

            <div>
              <Label>Ngày gửi</Label>
              <p className="mt-1 text-sm">{formatDate(request.createdAt)}</p>
            </div>

            <div>
              <Label>Admin xử lý</Label>
              <p className="mt-1 text-sm">
                {request.reviewedBy || "Chưa xử lý"}
              </p>
            </div>

            <div>
              <Label>Thời điểm xử lý</Label>
              <p className="mt-1 text-sm">
                {request.reviewedAt
                  ? formatDate(request.reviewedAt)
                  : "Chưa xử lý"}
              </p>
            </div>

            <div className="sm:col-span-2">
              <Label>Trạng thái</Label>
              <div className="mt-2">
                <Badge variant="outline" className={status.className}>
                  {status.label}
                </Badge>
              </div>
            </div>

            {request.status === "REJECTED" && (
              <div className="sm:col-span-2">
                <Label>Lý do từ chối</Label>
                <p className="mt-1 whitespace-pre-wrap text-sm">
                  {request.rejectionReason || "Không có"}
                </p>
              </div>
            )}
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Đóng
          </Button>

          {request.status === "PENDING" && (
            <>
              <Button onClick={onApprove}>
                <Check className="mr-2 size-4" />
                Phê duyệt
              </Button>

              <Button variant="destructive" onClick={onReject}>
                <X className="mr-2 size-4" />
                Từ chối
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
