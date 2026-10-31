import { SiteHeader } from "@/components/site-header";
import { SidebarInset } from "@/components/ui/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CalendarDays,
  Clock3,
  CheckCircle2,
  XCircle,
  Plus,
  ArrowRight,
  DoorOpen,
  MapPin,
  History,
  CalendarCheck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { BOOKING_STATUS, ROUTES } from "@/constants";
import type { BookingStatus } from "@/constants";
import { useEffect, useMemo, useState } from "react";
import type { Booking, BookingStatusCountData } from "@/types/api/booking";
import { bookingService } from "@/services/booking.service";

function BookingStatus({ status }: { status: string }) {
  const statusConfig: Record<string, { label: string; className: string }> = {
    PENDING: {
      label: "Chờ duyệt",
      className:
        "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-400",
    },
    CONFIRMED: {
      label: "Đã xác nhận",
      className:
        "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-400",
    },
    REJECTED: {
      label: "Đã từ chối",
      className:
        "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400",
    },
    CANCELLED: {
      label: "Đã hủy",
      className:
        "border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400",
    },
  };

  const config = statusConfig[status];

  return (
    <Badge variant="outline" className={config?.className}>
      {config?.label ?? status}
    </Badge>
  );
}

const initialCountData: BookingStatusCountData = {
  total: 0,
  pending: 0,
  confirmed: 0,
  rejected: 0,
  cancelled: 0,
};

const STATUS_KEY_MAP: Record<
  BookingStatus,
  keyof Omit<BookingStatusCountData, "total">
> = {
  [BOOKING_STATUS.PENDING]: "pending",
  [BOOKING_STATUS.CONFIRMED]: "confirmed",
  [BOOKING_STATUS.REJECTED]: "rejected",
  [BOOKING_STATUS.CANCELLED]: "cancelled",
};

export function LecturerDashboardPage() {
  const [history, setHistory] = useState<Booking[]>([]);
  const [statusCounts, setStatusCounts] =
    useState<BookingStatusCountData>(initialCountData);

  const bookingStats = useMemo(
    () => [
      {
        title: "Tổng lượt đặt phòng",
        value: statusCounts.total.toString(),
        description: "Tất cả booking của bạn",
        icon: CalendarDays,
        color: "text-indigo-600",
        bg: "bg-indigo-50 dark:bg-indigo-950/40",
      },
      {
        title: "Chờ duyệt",
        value: statusCounts.pending.toString(),
        description: "Đang chờ Admin xử lý",
        icon: Clock3,
        color: "text-amber-600",
        bg: "bg-amber-50 dark:bg-amber-950/40",
      },
      {
        title: "Đã xác nhận",
        value: statusCounts.confirmed.toString(),
        description: "Booking đã được chấp thuận",
        icon: CheckCircle2,
        color: "text-emerald-600",
        bg: "bg-emerald-50 dark:bg-emerald-950/40",
      },
      {
        title: "Đã từ chối",
        value: statusCounts.rejected.toString(),
        description: "Booking không được duyệt",
        icon: XCircle,
        color: "text-red-600",
        bg: "bg-red-50 dark:bg-red-950/40",
      },
      {
        title: "Đã hủy",
        value: statusCounts.cancelled.toString(),
        description: "Booking đã bị hủy bỏ",
        icon: XCircle,
        color: "text-slate-600",
        bg: "bg-slate-50 dark:bg-slate-900/40",
      },
    ],
    [statusCounts],
  );

  const upcomingBookings = useMemo(() => {
    return (
      history
        // 1. Chỉ lọc các lịch đặt ở trạng thái chờ duyệt hoặc đã xác nhận (Sắp tới)
        .filter(
          (b) =>
            b.status === BOOKING_STATUS.CONFIRMED ||
            b.status === BOOKING_STATUS.PENDING,
        )
        // 2. Sắp xếp theo thời gian bắt đầu từ gần nhất đến xa hơn
        .sort(
          (a, b) =>
            new Date(a.startAt).getTime() - new Date(b.startAt).getTime(),
        )
        // 3. Giới hạn hiển thị (Ví dụ: chỉ lấy 5 lịch đặt phòng sớm nhất)
        .slice(0, 5)
        // 4. Định dạng lại các trường cho khớp với giao diện UI của bạn
        .map((b) => {
          const startDate = new Date(b.startAt);
          const endDate = new Date(b.endAt);

          // Định dạng ngày: "DD/MM/YYYY"
          const dateFormatted = startDate.toLocaleDateString("vi-VN");

          // Định dạng giờ: "HH:MM - HH:MM"
          const timeFormatted = `${startDate.toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
          })} - ${endDate.toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
          })}`;

          return {
            id: b.id,
            room: b.facility.name, // Lấy tên phòng từ facility
            purpose: b.purpose,
            status: b.status,
            date: dateFormatted,
            time: timeFormatted,
            location: "Khu vực " + b.facility.name.split(" ")[0], // Hoặc để trống nếu API không trả về location riêng biệt
          };
        })
    );
  }, [history]);

  const recentBookings = useMemo(() => {
    return (
      history
        // 1. Sắp xếp theo ngày tạo (createdAt) mới nhất lên đầu giường
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
        // 2. Giới hạn hiển thị (Ví dụ: chỉ lấy 5 hoạt động gần đây nhất để giao diện gọn gàng)
        .slice(0, 5)
        // 3. Format cấu trúc dữ liệu tương thích với bảng hiển thị
        .map((b) => {
          const startDate = new Date(b.startAt);
          const endDate = new Date(b.endAt);

          // Format Ngày đặt: "DD/MM/YYYY"
          const dateFormatted = startDate.toLocaleDateString("vi-VN");

          // Format Thời gian sử dụng phòng: "HH:MM - HH:MM"
          const timeFormatted = `${startDate.toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
          })} - ${endDate.toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
          })}`;

          return {
            id: b.id,
            room: b.facility.name, // Lấy tên phòng từ object facility
            date: dateFormatted,
            time: timeFormatted,
            status: b.status,
          };
        })
    );
  }, [history]);

  const calculateStatusCounts = (bookingList: Booking[]) => {
    const counts = bookingList.reduce<BookingStatusCountData>(
      (acc, booking) => {
        acc.total += 1;

        const countKey = STATUS_KEY_MAP[booking.status];

        if (countKey in acc) {
          acc[countKey] += 1;
        }

        return acc;
      },
      { ...initialCountData },
    ); // Luôn clone initialCountData để tránh side-effect

    setStatusCounts(counts);
  };

  const handleFetchData = async () => {
    try {
      const response = await bookingService.bookingHistory();

      if (!response.data) {
        throw new Error("Lịch sử đặt phòng không có trong phản hồi.");
      }

      setHistory(response.data);

      calculateStatusCounts(history);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    handleFetchData();
  }, []);

  useEffect(() => {
    calculateStatusCounts(history);
  }, [history]);

  return (
    <SidebarInset>
      <SiteHeader title="Tổng quan" />

      <main className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
        {/* Tiêu đề */}
        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Tổng quan</h1>

            <p className="mt-1 text-sm text-muted-foreground">
              Chào mừng bạn quay trở lại CampusBook. Quản lý lịch đặt phòng và
              theo dõi các yêu cầu của bạn.
            </p>
          </div>

          <Link
            to={ROUTES.LECTURER.BOOKINGS.CREATE}
            className="flex gap-2 justify-center items-center border px-4 py-2 rounded-xl bg-black text-white"
          >
            <Plus className="mr-2 size-4" />
            Đặt phòng mới
          </Link>
        </section>

        {/* Thống kê booking cá nhân */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {bookingStats.map((stat) => {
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
                        {stat.value}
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

        {/* Đặt phòng nhanh */}
        <section>
          <Card className="overflow-hidden border-primary/20">
            <CardContent className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="flex items-start gap-4">
                <div className="rounded-xl bg-primary/10 p-3">
                  <DoorOpen className="size-6 text-primary" />
                </div>

                <div className="space-y-1">
                  <h2 className="font-semibold">
                    Bạn cần phòng cho buổi học tiếp theo?
                  </h2>

                  <p className="text-sm text-muted-foreground">
                    Tìm phòng còn trống theo thời gian và nhu cầu sử dụng.
                  </p>
                </div>
              </div>

              <Link
                to={ROUTES.LECTURER.BOOKINGS.CREATE}
                className="flex gap-2 justify-center items-center border px-4 py-2 rounded-xl"
              >
                Tìm phòng trống
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </CardContent>
          </Card>
        </section>

        {/* Lịch sắp tới */}
        <section>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2 text-base">
                  <CalendarCheck className="size-5 text-primary" />
                  Lịch đặt phòng sắp tới
                </CardTitle>

                <p className="text-sm text-muted-foreground">
                  Các yêu cầu đặt phòng trong thời gian tới.
                </p>
              </div>

              <Link
                to={ROUTES.LECTURER.BOOKINGS.LIST}
                className="flex gap-2 justify-center items-center px-4 py-2 "
              >
                Xem tất cả
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Hiển thị trạng thái trống nếu chưa có lịch đặt nào */}
              {upcomingBookings.length === 0 ? (
                <p className="text-sm text-center text-muted-foreground py-4">
                  Không có lịch đặt phòng nào sắp tới.
                </p>
              ) : (
                upcomingBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="flex flex-col gap-4 rounded-xl border p-4 transition-colors hover:bg-muted/30 sm:flex-row sm:items-center"
                  >
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                      <DoorOpen className="size-6 text-primary" />
                    </div>

                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold">{booking.room}</h3>

                        <BookingStatus status={booking.status} />
                      </div>

                      <p className="text-sm text-muted-foreground">
                        {booking.purpose}
                      </p>

                      <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <CalendarDays className="size-3.5" />
                          {booking.date}
                        </span>

                        <span className="flex items-center gap-1.5">
                          <Clock3 className="size-3.5" />
                          {booking.time}
                        </span>

                        <span className="flex items-center gap-1.5">
                          <MapPin className="size-3.5" />
                          {booking.location}
                        </span>
                      </div>
                    </div>

                    {/* <Button variant="outline" size="sm">
                      Chi tiết
                    </Button> */}
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </section>

        {/* Lịch sử booking */}
        {/* <section>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2 text-base">
                  <History className="size-5 text-primary" />
                  Hoạt động gần đây
                </CardTitle>

                <p className="text-sm text-muted-foreground">
                  Theo dõi trạng thái các yêu cầu đặt phòng đã tạo.
                </p>
              </div>

              <Button variant="ghost" size="sm">
                Lịch sử booking
                <ArrowRight className="ml-2 size-4" />
              </Button>
            </CardHeader>

            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50 text-left">
                      <th className="px-4 py-3 font-medium text-muted-foreground">
                        Mã booking
                      </th>

                      <th className="px-4 py-3 font-medium text-muted-foreground">
                        Phòng
                      </th>

                      <th className="px-4 py-3 font-medium text-muted-foreground">
                        Ngày đặt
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
                    {recentBookings.map((booking) => (
                      <tr
                        key={booking.id}
                        className="border-b last:border-0 hover:bg-muted/30"
                      >
                        <td className="whitespace-nowrap px-4 py-4 font-medium">
                          {booking.id}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4">
                          {booking.room}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-muted-foreground">
                          {booking.date}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4 text-muted-foreground">
                          {booking.time}
                        </td>

                        <td className="whitespace-nowrap px-4 py-4">
                          <BookingStatus status={booking.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </section> */}
        <section>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2 text-base">
                  <History className="size-5 text-primary" />
                  Hoạt động gần đây
                </CardTitle>

                <p className="text-sm text-muted-foreground">
                  Theo dõi trạng thái các yêu cầu đặt phòng đã tạo.
                </p>
              </div>

              <Button variant="ghost" size="sm">
                Lịch sử booking
                <ArrowRight className="ml-2 size-4" />
              </Button>
            </CardHeader>

            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50 text-left">
                      <th className="px-4 py-3 font-medium text-muted-foreground">
                        Mã booking
                      </th>

                      <th className="px-4 py-3 font-medium text-muted-foreground">
                        Phòng
                      </th>

                      <th className="px-4 py-3 font-medium text-muted-foreground">
                        Ngày đặt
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
                    {recentBookings.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="text-center py-8 text-muted-foreground"
                        >
                          Chưa có hoạt động đặt phòng nào gần đây.
                        </td>
                      </tr>
                    ) : (
                      recentBookings.map((booking) => (
                        <tr
                          key={booking.id}
                          className="border-b last:border-0 hover:bg-muted/30"
                        >
                          {/* Mã booking hiển thị dạng text thu gọn nếu id quá dài (ví dụ: b.id.substring(0,8)) */}
                          <td className="whitespace-nowrap px-4 py-4 font-medium">
                            #{booking.id.slice(0, 8).toUpperCase()}
                          </td>

                          <td className="whitespace-nowrap px-4 py-4">
                            {booking.room}
                          </td>

                          <td className="whitespace-nowrap px-4 py-4 text-muted-foreground">
                            {booking.date}
                          </td>

                          <td className="whitespace-nowrap px-4 py-4 text-muted-foreground">
                            {booking.time}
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
        </section>
      </main>
    </SidebarInset>
  );
}
