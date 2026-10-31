import { DataTable } from "@/components/common/data-table";
import { RequestStatCard } from "@/components/features/account-request/RequestStatCard";
import { lecturerColumns } from "@/components/features/lecturer/lecturer-columns";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset } from "@/components/ui/sidebar";
import { USER_STATUS, type UserStatus } from "@/constants";
import { lecturerService } from "@/services/lecturer.service";
import type { LecturerCountData, LecturerItem } from "@/types/api/lecturer";
import { Users, UserCheck, UserRoundX } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
const PAGE_SIZE = 10;

export function AdminLecturerListPage() {
  const [counts, setCounts] = useState<LecturerCountData>({
    ACTIVE: 0,
    INACTIVE: 0,
    total: 0,
  });
  const [requests, setRequests] = useState<LecturerItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalRows, setTotalRows] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const loadLecturerCount = useCallback(async () => {
    try {
      const response = await lecturerService.getLecturerCount();

      if (!response.data) {
        throw new Error("Số liệu giảng viên không có trong phản hồi.");
      }

      setCounts(response.data);
    } catch (error) {
      console.error(error);
    }
  }, []);

  const loadLecturerRequest = useCallback(
    async (currentPage = page, limit = PAGE_SIZE) => {
      setIsLoading(true);

      try {
        const response = await lecturerService.getLecturers({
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

  const handleToggleStatus = async (id: string, currentStatus: UserStatus) => {
    const nextStatus: UserStatus =
      currentStatus === USER_STATUS.ACTIVE
        ? USER_STATUS.INACTIVE
        : USER_STATUS.ACTIVE;

    try {
      await lecturerService.updateLecturerStatus(id, { status: nextStatus });

      toast.success("Cập nhật trạng thái tài khoản thành công!");

      setRequests((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: nextStatus } : item,
        ),
      );

      loadLecturerCount();
    } catch (error) {
      console.error(error);
      toast.error("Đã có lỗi xảy ra khi cập nhật trạng thái!");
    }
  };

  const columns = lecturerColumns(handleToggleStatus);

  useEffect(() => {
    void loadLecturerRequest(1, PAGE_SIZE);
    void loadLecturerCount();
  }, [loadLecturerCount, loadLecturerRequest]);

  const handlePagechange = (nextPage: number, limit: number) => {
    void loadLecturerRequest(nextPage, limit);
  };

  return (
    <SidebarInset>
      <SiteHeader title="Quản lý giảng viên" />

      <main className="flex-1 space-y-6 p-4 md:p-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Quản lý giảng viên
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Quản lý tài khoản, trạng thái hoạt động và thông tin giảng viên.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <RequestStatCard
            title="Tổng giảng viên"
            count={counts.total}
            icon={Users}
            iconBackgroundClassName="bg-amber-50"
            iconClassName="text-amber-700"
          />

          <RequestStatCard
            title="Đang hoạt động"
            count={counts.ACTIVE}
            icon={UserCheck}
            iconBackgroundClassName="bg-emerald-50"
            iconClassName="text-emerald-700"
          />

          <RequestStatCard
            title="Đã khóa"
            count={counts.INACTIVE}
            icon={UserRoundX}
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
          onPageChange={handlePagechange}
          searchKey="fullName"
          searchPlaceholder="Tìm theo họ và tên..."
          emptyMessage="Không có tài khoản giáo viên."
        />
      </main>
    </SidebarInset>
  );
}
