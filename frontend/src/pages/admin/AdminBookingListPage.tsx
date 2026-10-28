import { DataTable } from "@/components/common/data-table";
import { RequestStatCard } from "@/components/features/account-request/RequestStatCard";
import { ApproveBookingDialog } from "@/components/features/booking/ApproveBookingDialog";
import { bookingRequestColumn } from "@/components/features/booking/booking-request-columns";
import { BookingDetailDialog } from "@/components/features/booking/BookingDetailDialog";
import { RejectBookingDialog } from "@/components/features/booking/RejectBookingDialog";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset } from "@/components/ui/sidebar";
import { BOOKING_STATUS } from "@/constants";
import { bookingService } from "@/services/booking.service";
import {
  type BookingDetailData,
  type BookingItem,
  type BookingStatusCountData,
  type RejectAccountRequestBody,
} from "@/types/api/booking";
import { Ban, CheckCircle2, Clock3, LayoutGrid, XCircle } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
const PAGE_SIZE = 10;

export function AdminBookingListPage() {
  const [counts, setCounts] = useState<BookingStatusCountData>({
    total: 0,
    pending: 0,
    confirmed: 0,
    rejected: 0,
    cancelled: 0,
  });
  const [requests, setRequests] = useState<BookingItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [totalRows, setTotalRows] = useState(0);

  const [detailOpen, setDetailOpen] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [selectedDetailData, setSelectedDetailData] =
    useState<BookingDetailData | null>(null);

  const [approveOpen, setApproveOpen] = useState(false);
  const [isApproveLoading, setIsApproveLoading] = useState(false);
  const [approveError, setApproveError] = useState<string | null>(null);

  const [rejectOpen, setRejectOpen] = useState(false);
  const [isRejectLoading, setIsRejectLoading] = useState(false);
  const [rejectError, setRejectError] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  const [selectedRow, setSelectedRow] = useState<BookingItem | null>(null);

  // Mở dialog xem chi tiết
  const handleView = async (id: string) => {
    setDetailOpen(true);
    setDetailError(null);
    setSelectedDetailData(null);
    setIsDetailLoading(true);

    try {
      const response = await bookingService.getBookingDetail(id);

      setSelectedDetailData(response.data);
    } catch (error) {
      console.error(error);
      setDetailError("Không thể tải thông tin yêu cầu. Vui lòng thử lại.");
    } finally {
      setIsDetailLoading(false);
    }
  };

  // Mở dialog phê duyệt
  const handleApprove = async (id: string) => {
    setApproveOpen(true);
    setApproveError(null);
    setIsApproveLoading(true);

    try {
      await bookingService.approveBooking(id);
      toast.success("Phê duyệt yêu cầu đặt phòng thành công");
      setApproveOpen(false);

      setRequests((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: BOOKING_STATUS.CONFIRMED } : item,
        ),
      );

      loadBookingStatusCount();
    } catch (error) {
      console.error(error);
      setApproveError("Không thể tải thông tin yêu cầu. Vui lòng thử lại.");
      toast.error("Có lỗi xảy ra khi phê duyệt tài khoản.");
    } finally {
      setIsApproveLoading(false);
    }
  };

  // Mở dialog từ chối
  const handleReject = async (
    id: string,
    rejectionReason: RejectAccountRequestBody,
  ) => {
    setRejectOpen(true);
    setRejectError(null);
    setIsRejectLoading(true);

    try {
      await bookingService.rejectBooking(id, rejectionReason);

      toast.success("Từ chối yêu cầu đặt phòng thành công!");
      setRejectOpen(false);

      setRequests((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: BOOKING_STATUS.REJECTED } : item,
        ),
      );
      loadBookingStatusCount();
    } catch (error) {
      console.error(error);
      setRejectError("Không thể tải thông tin yêu cầu. Vui lòng thử lại.");
    } finally {
      setIsRejectLoading(false);
      setReason("");
    }
  };

  const loadBookingStatusCount = useCallback(async () => {
    try {
      const response = await bookingService.getBookingStatusCount();

      setCounts(response.data);
    } catch (error) {
      console.error(error);
    }
  }, []);

  const loadBookingRequest = useCallback(
    async (currentPage = page, limit = PAGE_SIZE) => {
      try {
        setIsLoading(true);

        const response = await bookingService.getBookings({
          page: String(currentPage),
          limit: String(limit),
        });

        setRequests(response.data?.items ?? []);
        setTotalRows(response.data?.pagination.totalItems ?? 0);
        setPage(currentPage);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    void loadBookingStatusCount();
    void loadBookingRequest();
  }, [loadBookingStatusCount]);

  const handlePagechange = (nextPage: number, limit: number) => {
    void loadBookingRequest(nextPage, limit);
  };

  const columns = bookingRequestColumn({
    onView: handleView,
    onSelectedRow: setSelectedRow,
    onOpenApproveDialog: () => setApproveOpen(true),
    onOpenRejectDialog: () => setRejectOpen(true),
  });

  return (
    <SidebarInset>
      <SiteHeader title="Quản lý đặt phòng" />
      <main className="flex-1 space-y-6 p-4 md:p-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Quản lý đặt phòng
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Theo dõi và xử lý các yêu cầu đặt phòng trong hệ thống.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <RequestStatCard
            title="Chờ duyệt"
            count={counts.pending}
            icon={Clock3}
            iconBackgroundClassName="bg-amber-100"
            iconClassName="text-amber-600"
          />

          <RequestStatCard
            title="Đã xác nhận"
            count={counts.confirmed}
            icon={CheckCircle2}
            iconBackgroundClassName="bg-emerald-100"
            iconClassName="text-emerald-600"
          />

          <RequestStatCard
            title="Đã từ chối"
            count={counts.rejected}
            icon={XCircle}
            iconBackgroundClassName="bg-red-100"
            iconClassName="text-red-600"
          />

          <RequestStatCard
            title="Đã hủy"
            count={counts.cancelled}
            icon={Ban}
            iconBackgroundClassName="bg-violet-100"
            iconClassName="text-violet-600"
          />

          <RequestStatCard
            title="Tổng số"
            count={counts.total}
            icon={LayoutGrid}
            iconBackgroundClassName="bg-blue-100"
            iconClassName="text-blue-600"
          />
        </div>

        <DataTable
          columns={columns}
          data={requests}
          isLoading={isLoading}
          paginationMode="server"
          totalRows={totalRows}
          onPageChange={handlePagechange}
          searchKey="fullName"
          searchPlaceholder="Tìm theo họ và tên..."
          emptyMessage="Không có tài khoản giáo viên."
        />
      </main>

      {/* Dialog xem chi tiết */}
      <BookingDetailDialog
        open={detailOpen && !approveOpen && !rejectOpen}
        request={selectedDetailData}
        isLoading={isDetailLoading}
        error={detailError}
        onOpenChange={setDetailOpen}
        onApprove={() => {
          setDetailOpen(false);
          setApproveOpen(true);
        }}
        onReject={() => {
          setDetailOpen(false);
          setRejectOpen(true);
        }}
      />

      {/* Dialog xác nhận phê duyệt */}
      <ApproveBookingDialog
        open={approveOpen}
        onOpenChange={setApproveOpen}
        request={selectedRow}
        onConfirm={handleApprove}
      />

      {/* Dialog từ chối */}
      <RejectBookingDialog
        open={rejectOpen}
        request={selectedRow}
        reason={reason}
        validationError={rejectError}
        onOpenChange={setRejectOpen}
        onReasonChange={(value) => {
          setReason(value);
          setRejectError(null);
        }}
        onConfirm={handleReject}
      />
    </SidebarInset>
  );
}
