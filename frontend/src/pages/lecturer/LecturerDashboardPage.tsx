// import { SiteHeader } from "@/components/site-header";
// import { SidebarInset } from "@/components/ui/sidebar";

// export function LecturerDashboardPage() {
//   return (
//     <SidebarInset>
//       <SiteHeader title="Tổng quan" />
//     </SidebarInset>
//   );
// }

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
  BookOpen,
} from "lucide-react";

// Dữ liệu mẫu để xây dựng giao diện.
// Sẽ thay bằng dữ liệu API sau.

const bookingStats = [
  {
    title: "Tổng lượt đặt phòng",
    value: "24",
    description: "Tất cả booking của bạn",
    icon: CalendarDays,
    color: "text-indigo-600",
    bg: "bg-indigo-50 dark:bg-indigo-950/40",
  },
  {
    title: "Chờ duyệt",
    value: "3",
    description: "Đang chờ Admin xử lý",
    icon: Clock3,
    color: "text-amber-600",
    bg: "bg-amber-50 dark:bg-amber-950/40",
  },
  {
    title: "Đã xác nhận",
    value: "8",
    description: "Booking đã được chấp thuận",
    icon: CheckCircle2,
    color: "text-emerald-600",
    bg: "bg-emerald-50 dark:bg-emerald-950/40",
  },
  {
    title: "Đã từ chối",
    value: "2",
    description: "Booking không được duyệt",
    icon: XCircle,
    color: "text-red-600",
    bg: "bg-red-50 dark:bg-red-950/40",
  },
];

const upcomingBookings = [
  {
    id: "BK001",
    room: "Phòng A101",
    location: "Tòa nhà A · Tầng 1",
    date: "28/10/2026",
    time: "08:00 – 10:00",
    purpose: "Giảng dạy môn Lập trình Web",
    status: "CONFIRMED",
  },
  {
    id: "BK002",
    room: "Phòng B203",
    location: "Tòa nhà B · Tầng 2",
    date: "29/10/2026",
    time: "13:00 – 15:00",
    purpose: "Thực hành cơ sở dữ liệu",
    status: "PENDING",
  },
  {
    id: "BK003",
    room: "Phòng C102",
    location: "Tòa nhà C · Tầng 1",
    date: "30/10/2026",
    time: "09:00 – 11:00",
    purpose: "Hướng dẫn đồ án",
    status: "CONFIRMED",
  },
];

const recentBookings = [
  {
    id: "BK004",
    room: "Phòng A102",
    date: "25/10/2026",
    time: "08:00 – 10:00",
    status: "CONFIRMED",
  },
  {
    id: "BK005",
    room: "Phòng B201",
    date: "24/10/2026",
    time: "13:00 – 15:00",
    status: "REJECTED",
  },
  {
    id: "BK006",
    room: "Phòng A101",
    date: "22/10/2026",
    time: "15:00 – 17:00",
    status: "CANCELLED",
  },
];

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

export function LecturerDashboardPage() {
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

          <Button>
            <Plus className="mr-2 size-4" />
            Đặt phòng mới
          </Button>
        </section>

        {/* Thống kê booking cá nhân */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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

              <Button variant="outline">
                Tìm phòng trống
                <ArrowRight className="ml-2 size-4" />
              </Button>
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

              <Button variant="ghost" size="sm">
                Xem tất cả
                <ArrowRight className="ml-2 size-4" />
              </Button>
            </CardHeader>

            <CardContent className="space-y-4">
              {upcomingBookings.map((booking) => (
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

                  <Button variant="outline" size="sm">
                    Chi tiết
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>

        {/* Lịch sử booking */}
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
        </section>

        {/* Hướng dẫn */}
        <Card className="bg-muted/30">
          <CardContent className="flex items-start gap-3 p-4">
            <div className="rounded-lg bg-primary/10 p-2">
              <BookOpen className="size-5 text-primary" />
            </div>

            <div className="space-y-1">
              <p className="text-sm font-medium">Lưu ý khi đặt phòng</p>

              <p className="text-sm text-muted-foreground">
                Kiểm tra thời gian sử dụng và tình trạng phòng trước khi đặt.
                Yêu cầu đặt phòng theo hình thức cần phê duyệt sẽ ở trạng thái
                chờ cho đến khi Admin xử lý.
              </p>
            </div>
          </CardContent>
        </Card>
      </main>
    </SidebarInset>
  );
}
