import { useCallback, useEffect, useState } from "react";
import { Check, X, Clock3 } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset } from "@/components/ui/sidebar";
import { RequestStatCard } from "@/components/features/account-request/RequestStatCard";
import { DataTable } from "@/components/common/data-table";
import { accountRequestColumns } from "@/components/features/account-request/account-request-columns";
import type {
  AccountRequestCountData,
  AccountRequestDetailResponse,
  AccountRequestItem,
} from "@/types/api/account-request";
import { accountRequestService } from "@/services/account-request.service";
import { AccountRequestDetailDialog } from "@/components/features/account-request/AccountRequestDetailDialog";
import { ApproveAccountRequestDialog } from "@/components/features/account-request/ApproveAccountRequestDialog";
import { RejectAccountRequestDialog } from "@/components/features/account-request/RejectAccountRequestDialog";

const PAGE_SIZE = 10;

export function AdminAccountRequestListPage() {
  const [requests, setRequests] = useState<AccountRequestItem[]>([]);

  const [counts, setCounts] = useState<AccountRequestCountData>({
    PENDING: 0,
    APPROVED: 0,
    REJECTED: 0,
    total: 0,
  });

  const [page, setPage] = useState(1);
  const [totalRows, setTotalRows] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const [approveOpen, setApproveOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [selectedRequest, setSelectedRequest] =
    useState<AccountRequestDetailResponse | null>(null);

  // Mở dialog xem chi tiết
  const handleView = async (id: string) => {
    setDetailOpen(true);
    // setSelectedRequest(null);
    setDetailError(null);
    setIsDetailLoading(true);

    try {
      const response = await accountRequestService.getAccountRequestDetail(id);

      setSelectedRequest(response.data);
    } catch (error) {
      console.error(error);
      setDetailError("Không thể tải thông tin yêu cầu. Vui lòng thử lại.");
    } finally {
      setIsDetailLoading(false);
    }
  };

  // Mở dialog phê duyệt
  const handleApprove = useCallback((id: string) => {
    console.log("Đã nhấn approve: " + id);
    setSelectedRequest(null);
    setApproveOpen(true);
  }, []);

  // Mở dialog từ chối
  const handleReject = useCallback((id: string) => {
    console.log("Đã nhấn reject: " + id);
    setSelectedRequest(null);
    setRejectOpen(true);
  }, []);

  const columns = accountRequestColumns(
    handleView,
    handleApprove,
    handleReject,
  );

  const loadAccountRequest = useCallback(
    async (currentPage = page, limit = PAGE_SIZE) => {
      setIsLoading(true);

      try {
        const response = await accountRequestService.getAccountRequests({
          page: String(currentPage),
          limit: String(limit),
        });

        setRequests(response.data?.items ?? []);

        // Điều chỉnh tên thuộc tính theo cấu trúc response API thực tế.
        setTotalRows(response.data?.pagination?.totalItems ?? 0);
        setPage(currentPage);
      } catch (error) {
        console.error(error);
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  const loadAccountRequestCount = useCallback(async () => {
    try {
      const response = await accountRequestService.getAccountRequestCount();
      setCounts(response.data);
    } catch (error) {
      console.error(error);
    }
  }, []);

  useEffect(() => {
    void loadAccountRequest(1, PAGE_SIZE);
    void loadAccountRequestCount();
  }, [loadAccountRequest, loadAccountRequestCount]);

  const handlePageChange = (nextPage: number, limit: number) => {
    void loadAccountRequest(nextPage, limit);
  };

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
          <RequestStatCard
            title="Chờ xử lý"
            count={counts.PENDING}
            icon={Clock3}
            iconBackgroundClassName="bg-amber-50"
            iconClassName="text-amber-700"
          />

          <RequestStatCard
            title="Đã phê duyệt"
            count={counts.APPROVED}
            icon={Check}
            iconBackgroundClassName="bg-emerald-50"
            iconClassName="text-emerald-700"
          />

          <RequestStatCard
            title="Đã từ chối"
            count={counts.REJECTED}
            icon={X}
            iconBackgroundClassName="bg-red-50"
            iconClassName="text-red-700"
          />
        </div>

        <DataTable
          columns={columns}
          data={requests}
          paginationMode="server"
          totalRows={totalRows}
          isLoading={isLoading}
          onPageChange={handlePageChange}
          onRefresh={() => {
            void loadAccountRequest(page, PAGE_SIZE);
            void loadAccountRequestCount();
          }}
          emptyMessage="Không có yêu cầu cấp tài khoản."
          searchKey="requester"
          searchPlaceholder="Tìm tên hoặc email..."
        />
      </main>

      {/* Dialog xem chi tiết */}
      <AccountRequestDetailDialog
        open={detailOpen && !approveOpen && !rejectOpen}
        request={selectedRequest}
        onOpenChange={setDetailOpen}
        onApprove={() => {
          setDetailOpen(false);
          setApproveOpen(true);
        }}
        onReject={() => {
          setDetailOpen(false);
          setApproveOpen(true);
        }}
        isLoading={isDetailLoading}
        error={detailError}
      />

      {/* Dialog xác nhận phê duyệt */}
      <ApproveAccountRequestDialog
        open={approveOpen}
        request={selectedRequest}
        onOpenChange={setApproveOpen}
        onConfirm={() => {}}
      />

      {/* Dialog từ chối */}
      <RejectAccountRequestDialog
        open={rejectOpen}
        request={selectedRequest}
        reason={"hehe"}
        validationError={"hehe"}
        onOpenChange={setRejectOpen}
        onReasonChange={() => {}}
        onConfirm={() => {}}
      />
    </SidebarInset>
  );
}
