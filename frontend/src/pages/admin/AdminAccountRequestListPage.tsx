import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Eye, Search, X, UserRound, Clock3 } from "lucide-react";

import { SiteHeader } from "@/components/site-header";
import { SidebarInset } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

type RequestStatus = "PENDING" | "APPROVED" | "REJECTED";

interface AccountRequest {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  phone: string | null;
  department: string | null;
  status: RequestStatus;
  reviewedBy: string | null;
  reviewedAt: string | null;
  rejectionReason: string | null;
  createdAt: string;
}

const initialRequests: AccountRequest[] = [
  {
    id: "550e8400-e29b-41d4-a716-446655440000",
    employeeCode: "GV004",
    fullName: "Nguyen Van A",
    email: "nguyenvana@utc.edu.vn",
    phone: "0912345678",
    department: "Công nghệ thông tin",
    status: "PENDING",
    reviewedBy: null,
    reviewedAt: null,
    rejectionReason: null,
    createdAt: "2026-10-18T07:00:00.000Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440001",
    employeeCode: "GV005",
    fullName: "Tran Thi B",
    email: "tranthib@utc.edu.vn",
    phone: "0987654321",
    department: "Kinh tế vận tải",
    status: "PENDING",
    reviewedBy: null,
    reviewedAt: null,
    rejectionReason: null,
    createdAt: "2026-10-19T08:30:00.000Z",
  },
  {
    id: "550e8400-e29b-41d4-a716-446655440002",
    employeeCode: "GV006",
    fullName: "Le Van C",
    email: "levanc@utc.edu.vn",
    phone: null,
    department: "Công trình",
    status: "APPROVED",
    reviewedBy: "Admin",
    reviewedAt: "2026-10-17T09:00:00.000Z",
    rejectionReason: null,
    createdAt: "2026-10-15T06:00:00.000Z",
  },
];

const statusConfig: Record<
  RequestStatus,
  { label: string; className: string }
> = {
  PENDING: {
    label: "Chờ xử lý",
    className: "border-amber-200 bg-amber-50 text-amber-700",
  },
  APPROVED: {
    label: "Đã phê duyệt",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  REJECTED: {
    label: "Đã từ chối",
    className: "border-red-200 bg-red-50 text-red-700",
  },
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
}

export function AdminAccountRequestListPage() {
  const [requests, setRequests] = useState<AccountRequest[]>(initialRequests);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedRequest, setSelectedRequest] = useState<AccountRequest | null>(
    null,
  );
  const [rejectOpen, setRejectOpen] = useState(false);
  const [approveOpen, setApproveOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [validationError, setValidationError] = useState("");

  const filteredRequests = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return requests.filter((request) => {
      const matchesSearch = [
        request.employeeCode,
        request.fullName,
        request.email,
      ].some((value) => value.toLowerCase().includes(keyword));

      const matchesStatus =
        statusFilter === "ALL" || request.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [requests, search, statusFilter]);

  const pendingCount = requests.filter(
    (request) => request.status === "PENDING",
  ).length;

  const approvedCount = requests.filter(
    (request) => request.status === "APPROVED",
  ).length;

  const rejectedCount = requests.filter(
    (request) => request.status === "REJECTED",
  ).length;

  function handleApprove() {
    if (!selectedRequest) return;

    // TODO: Gọi PATCH /api/v1/account-requests/:id/approve.
    setRequests((current) =>
      current.map((request) =>
        request.id === selectedRequest.id
          ? {
              ...request,
              status: "APPROVED",
              reviewedBy: "Admin hiện tại",
              reviewedAt: new Date().toISOString(),
              rejectionReason: null,
            }
          : request,
      ),
    );

    setApproveOpen(false);
    setSelectedRequest(null);
  }

  function handleReject() {
    if (!selectedRequest) return;

    const reason = rejectionReason.trim();

    if (!reason) {
      setValidationError("Vui lòng nhập lý do từ chối.");
      return;
    }

    if (reason.length > 1000) {
      setValidationError("Lý do không được vượt quá 1000 ký tự.");
      return;
    }

    // TODO: Gọi PATCH /api/v1/account-requests/:id/reject.
    setRequests((current) =>
      current.map((request) =>
        request.id === selectedRequest.id
          ? {
              ...request,
              status: "REJECTED",
              reviewedBy: "Admin hiện tại",
              reviewedAt: new Date().toISOString(),
              rejectionReason: reason,
            }
          : request,
      ),
    );

    setRejectOpen(false);
    setSelectedRequest(null);
    setRejectionReason("");
    setValidationError("");
  }

  return (
    <SidebarInset>
      <SiteHeader title="Yêu cầu cấp tài khoản" />

      <main className="flex-1 space-y-6 p-4 md:p-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Quản lý yêu cầu cấp tài khoản
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Theo dõi và xử lý yêu cầu cấp tài khoản của cán bộ, giảng viên.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <Card>
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-sm text-muted-foreground">Chờ xử lý</p>
                <p className="mt-2 text-2xl font-semibold">{pendingCount}</p>
              </div>
              <div className="rounded-lg bg-amber-50 p-3 text-amber-700">
                <Clock3 className="size-5" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-sm text-muted-foreground">Đã phê duyệt</p>
                <p className="mt-2 text-2xl font-semibold">{approvedCount}</p>
              </div>
              <div className="rounded-lg bg-emerald-50 p-3 text-emerald-700">
                <Check className="size-5" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center justify-between p-5">
              <div>
                <p className="text-sm text-muted-foreground">Đã từ chối</p>
                <p className="mt-2 text-2xl font-semibold">{rejectedCount}</p>
              </div>
              <div className="rounded-lg bg-red-50 p-3 text-red-700">
                <X className="size-5" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <UserRound className="size-5" />
              Danh sách yêu cầu
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="flex flex-col gap-3 md:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Tìm theo mã cán bộ, họ tên hoặc email..."
                  className="pl-9"
                />
              </div>

              <Select
                value={statusFilter}
                onValueChange={(value) => setStatusFilter(value ?? "ALL")}
              >
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Lọc trạng thái" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tất cả trạng thái</SelectItem>
                  <SelectItem value="PENDING">Chờ xử lý</SelectItem>
                  <SelectItem value="APPROVED">Đã phê duyệt</SelectItem>
                  <SelectItem value="REJECTED">Đã từ chối</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="overflow-x-auto rounded-md border">
              <table className="w-full min-w-[900px] text-sm">
                <thead className="bg-muted/50">
                  <tr className="border-b text-left">
                    <th className="px-4 py-3 font-medium">Người yêu cầu</th>
                    <th className="px-4 py-3 font-medium">Mã cán bộ</th>
                    <th className="px-4 py-3 font-medium">Khoa / Bộ môn</th>
                    <th className="px-4 py-3 font-medium">Ngày gửi</th>
                    <th className="px-4 py-3 font-medium">Trạng thái</th>
                    <th className="px-4 py-3 text-right font-medium">
                      Thao tác
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredRequests.map((request) => {
                    const status = statusConfig[request.status];

                    return (
                      <tr
                        key={request.id}
                        className="border-b last:border-0 hover:bg-muted/30"
                      >
                        <td className="px-4 py-4">
                          <p className="font-medium">{request.fullName}</p>
                          <p className="mt-1 text-muted-foreground">
                            {request.email}
                          </p>
                        </td>

                        <td className="px-4 py-4">{request.employeeCode}</td>

                        <td className="px-4 py-4">
                          {request.department || "Chưa cập nhật"}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4">
                          {formatDate(request.createdAt)}
                        </td>

                        <td className="px-4 py-4">
                          <Badge variant="outline" className={status.className}>
                            {status.label}
                          </Badge>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="outline"
                              size="icon"
                              aria-label="Xem chi tiết"
                              title="Xem chi tiết"
                              onClick={() => {
                                setSelectedRequest(request);
                              }}
                            >
                              <Eye className="size-4" />
                            </Button>

                            {request.status === "PENDING" && (
                              <>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="text-emerald-700 hover:bg-emerald-50"
                                  aria-label="Phê duyệt"
                                  title="Phê duyệt"
                                  onClick={() => {
                                    setSelectedRequest(request);
                                    setApproveOpen(true);
                                  }}
                                >
                                  <Check className="size-4" />
                                </Button>

                                <Button
                                  variant="outline"
                                  size="icon"
                                  className="text-destructive"
                                  aria-label="Từ chối"
                                  title="Từ chối"
                                  onClick={() => {
                                    setSelectedRequest(request);
                                    setRejectionReason("");
                                    setValidationError("");
                                    setRejectOpen(true);
                                  }}
                                >
                                  <X className="size-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                  {filteredRequests.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-4 py-12 text-center text-muted-foreground"
                      >
                        Không tìm thấy yêu cầu phù hợp.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <p className="text-sm text-muted-foreground">
              Hiển thị {filteredRequests.length} / {requests.length} yêu cầu
            </p>
          </CardContent>
        </Card>
      </main>

      {/* Account request detail */}
      <Dialog
        open={Boolean(selectedRequest) && !approveOpen && !rejectOpen}
        onOpenChange={(open) => {
          if (!open) setSelectedRequest(null);
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Chi tiết yêu cầu cấp tài khoản</DialogTitle>
            <DialogDescription>
              Thông tin người yêu cầu và trạng thái xử lý.
            </DialogDescription>
          </DialogHeader>

          {selectedRequest && (
            <div className="grid gap-4 py-2 sm:grid-cols-2">
              <div>
                <Label>Mã cán bộ</Label>
                <p className="mt-1 text-sm">{selectedRequest.employeeCode}</p>
              </div>
              <div>
                <Label>Họ và tên</Label>
                <p className="mt-1 text-sm">{selectedRequest.fullName}</p>
              </div>
              <div>
                <Label>Email</Label>
                <p className="mt-1 break-all text-sm">
                  {selectedRequest.email}
                </p>
              </div>
              <div>
                <Label>Số điện thoại</Label>
                <p className="mt-1 text-sm">
                  {selectedRequest.phone || "Chưa cập nhật"}
                </p>
              </div>
              <div>
                <Label>Khoa / Bộ môn</Label>
                <p className="mt-1 text-sm">
                  {selectedRequest.department || "Chưa cập nhật"}
                </p>
              </div>
              <div>
                <Label>Ngày gửi</Label>
                <p className="mt-1 text-sm">
                  {formatDate(selectedRequest.createdAt)}
                </p>
              </div>
              <div>
                <Label>Admin xử lý</Label>
                <p className="mt-1 text-sm">
                  {selectedRequest.reviewedBy || "Chưa xử lý"}
                </p>
              </div>
              <div>
                <Label>Thời điểm xử lý</Label>
                <p className="mt-1 text-sm">
                  {selectedRequest.reviewedAt
                    ? formatDate(selectedRequest.reviewedAt)
                    : "Chưa xử lý"}
                </p>
              </div>
              <div className="sm:col-span-2">
                <Label>Trạng thái</Label>
                <div className="mt-2">
                  <Badge
                    variant="outline"
                    className={statusConfig[selectedRequest.status].className}
                  >
                    {statusConfig[selectedRequest.status].label}
                  </Badge>
                </div>
              </div>
              {selectedRequest.status === "REJECTED" && (
                <div className="sm:col-span-2">
                  <Label>Lý do từ chối</Label>
                  <p className="mt-1 whitespace-pre-wrap text-sm">
                    {selectedRequest.rejectionReason || "Không có"}
                  </p>
                </div>
              )}
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedRequest(null)}>
              Đóng
            </Button>
            {selectedRequest?.status === "PENDING" && (
              <>
                <Button onClick={() => setApproveOpen(true)}>
                  <Check className="mr-2 size-4" />
                  Phê duyệt
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    setRejectionReason("");
                    setValidationError("");
                    setRejectOpen(true);
                  }}
                >
                  <X className="mr-2 size-4" />
                  Từ chối
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Approve confirmation */}
      <Dialog open={approveOpen} onOpenChange={setApproveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Xác nhận phê duyệt</DialogTitle>
            <DialogDescription>
              {selectedRequest
                ? `Tạo tài khoản cho ${selectedRequest.fullName} và gửi thông tin đăng nhập đến ${selectedRequest.email}?`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApproveOpen(false)}>
              Hủy
            </Button>
            <Button onClick={handleApprove}>Xác nhận</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reject request */}
      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Từ chối yêu cầu</DialogTitle>
            <DialogDescription>
              Lý do từ chối sẽ được lưu và gửi đến email người yêu cầu.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor="rejectionReason">
              Lý do từ chối <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="rejectionReason"
              value={rejectionReason}
              onChange={(event) => {
                setRejectionReason(event.target.value);
                setValidationError("");
              }}
              placeholder="Nhập lý do từ chối..."
              rows={4}
              maxLength={1000}
              aria-invalid={Boolean(validationError)}
            />
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm text-destructive">{validationError}</p>
              <span className="shrink-0 text-xs text-muted-foreground">
                {rejectionReason.length}/1000
              </span>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectOpen(false)}>
              Hủy
            </Button>
            <Button variant="destructive" onClick={handleReject}>
              Xác nhận từ chối
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SidebarInset>
  );
}
