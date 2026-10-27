import { DataTable } from "@/components/common/data-table";
import { RequestStatCard } from "@/components/features/account-request/RequestStatCard";
import { bookingRequestColumn } from "@/components/features/booking/booking-request-columns";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset } from "@/components/ui/sidebar";
import { bookingService } from "@/services/booking.service";
import {
  type BookingItem,
  type BookingStatusCountData,
} from "@/types/api/booking";
import { Ban, CheckCircle2, Clock3, LayoutGrid, XCircle } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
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
          columns={bookingRequestColumn()}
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
    </SidebarInset>
  );
}
