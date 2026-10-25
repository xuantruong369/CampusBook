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
  RejectAccountRequestBody,
  UserDetail,
} from "@/types/api/account-request";
import { accountRequestService } from "@/services/account-request.service";
import { AccountRequestDetailDialog } from "@/components/features/account-request/AccountRequestDetailDialog";
import { ApproveAccountRequestDialog } from "@/components/features/account-request/ApproveAccountRequestDialog";
import { RejectAccountRequestDialog } from "@/components/features/account-request/RejectAccountRequestDialog";
import { toast } from "sonner";
import { ACCOUNT_REQUEST_STATUS } from "@/constants";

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
  const [isApproveLoading, setIsApproveLoading] = useState(false);
  const [approveError, setApproveError] = useState<string | null>(null);

  const [rejectOpen, setRejectOpen] = useState(false);
  const [isRejectLoading, setIsRejectLoading] = useState(false);
  const [rejectError, setRejectError] = useState<string | null>(null);
  const [reason, setReason] = useState("");

  const [selectedRow, setSelectedRow] = useState<AccountRequestItem | null>(
    null,
  );

  const [detailOpen, setDetailOpen] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [selectedDetailData, setSelectedDetailData] =
    useState<AccountRequestDetailResponse | null>(null);

  // Mở dialog xem chi tiết
  const handleView = async (id: string) => {
    setDetailOpen(true);
    // setSelectedRequest(null);
    setDetailError(null);
    setIsDetailLoading(true);

    try {
      const response = await accountRequestService.getAccountRequestDetail(id);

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
      await accountRequestService.approveAccountRequest(id);
      toast.success("Phê duyệt tài khoản thành công!");
      setApproveOpen(false);

      // await Promise.all([
      //   loadAccountRequest(page, PAGE_SIZE),
      //   loadAccountRequestCount(),
      // ]);
      setRequests((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, status: ACCOUNT_REQUEST_STATUS.APPROVED }
            : item,
        ),
      );

      loadAccountRequestCount();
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
      await accountRequestService.rejectAccountRequest(id, rejectionReason);

      toast.success("Từ chối tài khoản thành công!");
      setRejectOpen(false);

      // await Promise.all([
      //   loadAccountRequest(page, PAGE_SIZE),
      //   loadAccountRequestCount(),
      // ]);
      setRequests((prev) =>
        prev.map((item) =>
          item.id === id
            ? { ...item, status: ACCOUNT_REQUEST_STATUS.REJECTED }
            : item,
        ),
      );
      loadAccountRequestCount();
    } catch (error) {
      console.error(error);
      setRejectError("Không thể tải thông tin yêu cầu. Vui lòng thử lại.");
    } finally {
      setIsRejectLoading(false);
      setReason("");
    }
  };

  const columns = accountRequestColumns(
    handleView,
    (row) => setSelectedRow(row),
    () => setApproveOpen(true),
    () => setRejectOpen(true),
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
        request={selectedDetailData}
        onOpenChange={setDetailOpen}
        onApprove={() => {
          setDetailOpen(false);
          setApproveOpen(true);
        }}
        onReject={() => {
          setDetailOpen(false);
          setRejectOpen(true);
        }}
        isLoading={isDetailLoading}
        error={detailError}
      />

      {/* Dialog xác nhận phê duyệt */}
      <ApproveAccountRequestDialog
        open={approveOpen}
        request={selectedRow}
        onOpenChange={setApproveOpen}
        onConfirm={handleApprove}
      />

      {/* Dialog từ chối */}
      <RejectAccountRequestDialog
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
