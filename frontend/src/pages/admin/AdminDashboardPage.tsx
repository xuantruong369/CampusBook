// import { SiteHeader } from "@/components/site-header";
// import { SidebarInset } from "@/components/ui/sidebar";

// export function AdminDashboardPage() {
//   return (
//     <SidebarInset>
//       <SiteHeader title="Tổng quan" />
//       <main className="flex-1 space-y-6 p-4 md:p-6">
//         <div>
//           <h1 className="text-2xl font-semibold tracking-tight">
//             Tổng quan hệ thống
//           </h1>
//           <p className="mt-1 text-sm text-muted-foreground">
//             Xin chào, Admin! Theo dõi hoạt động CampusBook
//           </p>
//         </div>
//       </main>
//     </SidebarInset>
//   );
// }

import { SiteHeader } from "@/components/site-header";
import { SidebarInset } from "@/components/ui/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  UserRoundPlus,
  CalendarDays,
  Clock3,
  ChevronRight,
  DoorOpen,
  ChartNoAxesColumnIncreasing,
  Zap,
  ArrowUpRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { ROUTES } from "@/constants";
import { accountRequestService } from "@/services/account-request.service";
import { bookingService } from "@/services/booking.service";
import { lecturerService } from "@/services/lecturer.service";
import type { BookingItem, BookingStatusCountData } from "@/types/api/booking";
import type { AccountRequestCountData } from "@/types/api/account-request";
import type { LecturerCountData } from "@/types/api/lecturer";

const initialBookingCounts: BookingStatusCountData = {
  total: 0,
  pending: 0,
  confirmed: 0,
  rejected: 0,
  cancelled: 0,
};

const initialAccountRequestCounts: AccountRequestCountData = {
  PENDING: 0,
  APPROVED: 0,
  REJECTED: 0,
  total: 0,
};

const initialLecturerCounts: LecturerCountData = {
  ACTIVE: 0,
  INACTIVE: 0,
  total: 0,
};

const formatTime = (date: Date) =>
  date.toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  });

const formatDate = (date: Date) => date.toLocaleDateString("vi-VN");

const formatTimeRange = (startAt: string, endAt: string) =>
  `${formatTime(new Date(startAt))} – ${formatTime(new Date(endAt))}`;

const isToday = (value: string, today: Date) => {
  const date = new Date(value);

  return (
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()
  );
};

function BookingStatus({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PENDING:
      "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-400",
    CONFIRMED:
      "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-400",
    REJECTED:
      "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400",
    CANCELLED:
      "border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400",
  };

  const labels: Record<string, string> = {
    PENDING: "Chờ duyệt",
    CONFIRMED: "Đã xác nhận",
    REJECTED: "Đã từ chối",
    CANCELLED: "Đã hủy",
  };

  return (
    <Badge variant="outline" className={styles[status] ?? ""}>
      {labels[status] ?? status}
    </Badge>
  );
}

export function AdminDashboardPage() {
  const [lecturerCounts, setLecturerCounts] =
    useState<LecturerCountData>(initialLecturerCounts);
  const [accountRequestCounts, setAccountRequestCounts] =
    useState<AccountRequestCountData>(initialAccountRequestCounts);
  const [bookingCounts, setBookingCounts] =
    useState<BookingStatusCountData>(initialBookingCounts);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const loadDashboardData = async () => {
      try {
        const [
          lecturerResponse,
          accountRequestResponse,
          bookingCountResponse,
          bookingListResponse,
        ] = await Promise.all([
          lecturerService.getLecturerCount(),
          accountRequestService.getAccountRequestCount(),
          bookingService.getBookingStatusCount(),
          bookingService.getBookings({ page: "1", limit: "100" }),
        ]);

        if (
          !lecturerResponse.success ||
          !lecturerResponse.data ||
          !accountRequestResponse.success ||
          !accountRequestResponse.data ||
          !bookingCountResponse.success ||
          !bookingCountResponse.data ||
          !bookingListResponse.success ||
          !bookingListResponse.data
        ) {
          throw new Error("Dashboard API response did not contain data");
        }

        if (isMounted) {
          setLecturerCounts(lecturerResponse.data);
          setAccountRequestCounts(accountRequestResponse.data);
          setBookingCounts(bookingCountResponse.data);
          setBookings(bookingListResponse.data.items);
        }
      } catch (error) {
        console.error("Failed to load admin dashboard data:", error);

        if (isMounted) {
          setLoadError("Không thể tải dữ liệu tổng quan. Vui lòng thử lại.");
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadDashboardData();

    return () => {
      isMounted = false;
    };
  }, []);

  const stats = [
    {
      title: "Tổng giảng viên",
      value: lecturerCounts.total,
      description: `Đang hoạt động: ${lecturerCounts.ACTIVE}`,
      icon: Users,
      color: "text-indigo-600",
      bg: "bg-indigo-50 dark:bg-indigo-950/40",
    },
    {
      title: "Chờ cấp tài khoản",
      value: accountRequestCounts.PENDING,
      description: "Yêu cầu cần xử lý",
      icon: UserRoundPlus,
      color: "text-amber-600",
      bg: "bg-amber-50 dark:bg-amber-950/40",
    },
    {
      title: "Tổng lượt đặt phòng",
      value: bookingCounts.total,
      description: "Tất cả trạng thái",
      icon: CalendarDays,
      color: "text-sky-600",
      bg: "bg-sky-50 dark:bg-sky-950/40",
    },
    {
      title: "Booking chờ duyệt",
      value: bookingCounts.pending,
      description: "Cần Admin xử lý",
      icon: Clock3,
      color: "text-emerald-600",
      bg: "bg-emerald-50 dark:bg-emerald-950/40",
    },
  ];

  const recentBookings = useMemo(() => bookings.slice(0, 5), [bookings]);
  const todayBookings = useMemo(
    () =>
      bookings
        .filter((booking) => isToday(booking.startAt, new Date()))
        .sort(
          (a, b) =>
            new Date(a.startAt).getTime() - new Date(b.startAt).getTime(),
        ),
    [bookings],
  );

  return (
    <SidebarInset>
      <SiteHeader title="Tổng quan" />

      <main className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
        {/* Tiêu đề trang */}
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Tổng quan hệ thống
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Xin chào, Admin! Theo dõi hoạt động CampusBook.
          </p>
        </div>

        {loadError && (
          <p role="alert" className="text-sm text-destructive">
            {loadError}
          </p>
        )}

        {/* Các thẻ thống kê */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <Card
                key={stat.title}
                className="transition-shadow hover:shadow-md"
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-3">
                      <p className="text-sm text-muted-foreground">
                        {stat.title}
                      </p>

                      <p className="text-3xl font-bold tracking-tight">
                        {isLoading || loadError ? "—" : stat.value}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        {stat.description}
                      </p>
                    </div>

                    <div className={`rounded-xl p-3 ${stat.bg}`}>
                      <Icon className={`size-5 ${stat.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </section>

        {/* Khu vực cần xử lý và lịch hôm nay */}
        <section className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
          {/* Công việc cần xử lý */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2 text-base">
                <Zap className="size-5 text-amber-500" />
                Cần xử lý ngay
              </CardTitle>

              <Button
                variant="ghost"
                size="sm"
                render={<Link to={ROUTES.ADMIN.ACCOUNT_REQUESTS.LIST} />}
              >
                Xem tất cả
                <ChevronRight className="ml-1 size-4" />
              </Button>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="flex items-center gap-4 rounded-xl border bg-amber-50/50 p-4 dark:bg-amber-950/10">
                <div className="rounded-lg bg-amber-100 p-3 dark:bg-amber-950/50">
                  <UserRoundPlus className="size-5 text-amber-600" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-medium">Yêu cầu cấp tài khoản</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {isLoading || loadError
                      ? "Đang tải số liệu..."
                      : `${accountRequestCounts.PENDING} yêu cầu đang chờ xét duyệt`}
                  </p>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  render={<Link to={ROUTES.ADMIN.ACCOUNT_REQUESTS.LIST} />}
                >
                  Xem chi tiết
                </Button>
              </div>

              <div className="flex items-center gap-4 rounded-xl border bg-orange-50/50 p-4 dark:bg-orange-950/10">
                <div className="rounded-lg bg-orange-100 p-3 dark:bg-orange-950/50">
                  <CalendarDays className="size-5 text-orange-600" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-medium">Yêu cầu đặt phòng</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {isLoading || loadError
                      ? "Đang tải số liệu..."
                      : `${bookingCounts.pending} booking đang chờ xử lý`}
                  </p>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  render={<Link to={ROUTES.ADMIN.BOOKINGS.LIST} />}
                >
                  Xem chi tiết
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Lịch đặt phòng hôm nay */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2 text-base">
                <CalendarDays className="size-5 text-primary" />
                Lịch hôm nay
              </CardTitle>

              <Button
                variant="ghost"
                size="sm"
                render={<Link to={ROUTES.ADMIN.SCHEDULE} />}
              >
                Xem lịch đầy đủ
                <ChevronRight className="ml-1 size-4" />
              </Button>
            </CardHeader>

            <CardContent className="space-y-5">
              <p className="text-sm text-muted-foreground">
                Lịch bắt đầu hôm nay trong 100 lượt đặt gần nhất.
              </p>

              {isLoading ? (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  Đang tải lịch...
                </p>
              ) : todayBookings.length === 0 ? (
                <p className="py-4 text-center text-sm text-muted-foreground">
                  {loadError
                    ? "Không thể tải lịch đặt phòng."
                    : "Không có lịch bắt đầu hôm nay trong 100 lượt đặt gần nhất."}
                </p>
              ) : (
                todayBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="flex items-center gap-3"
                  >
                    <span
                      className={`size-2 shrink-0 rounded-full ${
                        booking.status === "PENDING"
                          ? "bg-amber-500"
                          : booking.status === "CONFIRMED"
                            ? "bg-emerald-500"
                            : booking.status === "REJECTED"
                              ? "bg-red-500"
                              : "bg-slate-500"
                      }`}
                    />

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {booking.facility.name}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatTimeRange(booking.startAt, booking.endAt)}
                      </p>
                    </div>

                    <BookingStatus status={booking.status} />
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </section>

        {/* Booking gần đây */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2 text-base">
                <ChartNoAxesColumnIncreasing className="size-5 text-primary" />
                Lịch đặt phòng gần đây
              </CardTitle>

              <p className="text-sm text-muted-foreground">
                Theo dõi các yêu cầu đặt phòng mới nhất.
              </p>
            </div>

            <Button
              variant="outline"
              size="sm"
              render={<Link to={ROUTES.ADMIN.BOOKINGS.LIST} />}
            >
              Xem tất cả
              <ArrowUpRight className="ml-2 size-4" />
            </Button>
          </CardHeader>

          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full caption-bottom text-sm">
                <thead>
                  <tr className="border-b bg-muted/50 text-left">
                    <th className="px-4 py-3 font-medium text-muted-foreground">
                      Phòng
                    </th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">
                      Người đặt
                    </th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">
                      Thời gian
                    </th>
                    <th className="px-4 py-3 font-medium text-muted-foreground">
                      Trạng thái
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {isLoading ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="py-8 text-center text-muted-foreground"
                      >
                        Đang tải lịch đặt phòng...
                      </td>
                    </tr>
                  ) : loadError ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="py-8 text-center text-muted-foreground"
                      >
                        Không thể tải lịch đặt phòng.
                      </td>
                    </tr>
                  ) : recentBookings.length === 0 ? (
                    <tr>
                      <td
                        colSpan={4}
                        className="py-8 text-center text-muted-foreground"
                      >
                        Chưa có yêu cầu đặt phòng.
                      </td>
                    </tr>
                  ) : (
                    recentBookings.map((booking) => (
                      <tr
                        key={booking.id}
                        className="border-b last:border-0 transition-colors hover:bg-muted/40"
                      >
                        <td className="whitespace-nowrap px-4 py-4">
                          <div className="flex items-center gap-2">
                            <DoorOpen className="size-4 text-muted-foreground" />
                            <span className="font-medium">
                              {booking.facility.name}
                            </span>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-muted-foreground">
                          {booking.user.fullName}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-muted-foreground">
                          {formatDate(new Date(booking.startAt))} ·{" "}
                          {formatTimeRange(booking.startAt, booking.endAt)}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4">
                          <BookingStatus status={booking.status} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </main>
    </SidebarInset>
  );
}
