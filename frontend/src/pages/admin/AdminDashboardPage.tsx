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

const stats = [
  {
    title: "Tổng giảng viên",
    value: "128",
    description: "Đang hoạt động: 120",
    icon: Users,
    color: "text-indigo-600",
    bg: "bg-indigo-50 dark:bg-indigo-950/40",
  },
  {
    title: "Chờ cấp tài khoản",
    value: "12",
    description: "Yêu cầu cần xử lý",
    icon: UserRoundPlus,
    color: "text-amber-600",
    bg: "bg-amber-50 dark:bg-amber-950/40",
  },
  {
    title: "Tổng lượt đặt phòng",
    value: "356",
    description: "Tất cả trạng thái",
    icon: CalendarDays,
    color: "text-sky-600",
    bg: "bg-sky-50 dark:bg-sky-950/40",
  },
  {
    title: "Booking chờ duyệt",
    value: "8",
    description: "Cần Admin xử lý",
    icon: Clock3,
    color: "text-emerald-600",
    bg: "bg-emerald-50 dark:bg-emerald-950/40",
  },
];

const recentBookings = [
  {
    room: "Phòng A101",
    lecturer: "Nguyễn Văn A",
    time: "08:00 – 10:00",
    status: "PENDING",
  },
  {
    room: "Phòng B203",
    lecturer: "Trần Thị B",
    time: "13:00 – 15:00",
    status: "CONFIRMED",
  },
  {
    room: "Phòng C102",
    lecturer: "Lê Văn C",
    time: "15:00 – 17:00",
    status: "PENDING",
  },
  {
    room: "Phòng A102",
    lecturer: "Phạm Thị D",
    time: "17:00 – 19:00",
    status: "CANCELLED",
  },
];

const todayBookings = [
  {
    room: "Phòng A101",
    time: "08:00 – 10:00",
    status: "Đã xác nhận",
    color: "bg-emerald-500",
  },
  {
    room: "Phòng B203",
    time: "13:00 – 15:00",
    status: "Chờ duyệt",
    color: "bg-amber-500",
  },
  {
    room: "Phòng C102",
    time: "15:00 – 17:00",
    status: "Đã xác nhận",
    color: "bg-emerald-500",
  },
];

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

        {/* Khu vực cần xử lý và lịch hôm nay */}
        <section className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
          {/* Công việc cần xử lý */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2 text-base">
                <Zap className="size-5 text-amber-500" />
                Cần xử lý ngay
              </CardTitle>

              <Button variant="ghost" size="sm">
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
                    12 yêu cầu đang chờ xét duyệt
                  </p>
                </div>

                <Button variant="outline" size="sm">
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
                    8 booking đang chờ xử lý
                  </p>
                </div>

                <Button variant="outline" size="sm">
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

              <Button variant="ghost" size="sm">
                Xem lịch đầy đủ
                <ChevronRight className="ml-1 size-4" />
              </Button>
            </CardHeader>

            <CardContent className="space-y-5">
              <p className="text-sm text-muted-foreground">
                Các lượt đặt phòng trong ngày
              </p>

              {todayBookings.map((booking) => (
                <div
                  key={`${booking.room}-${booking.time}`}
                  className="flex items-center gap-3"
                >
                  <span
                    className={`size-2 shrink-0 rounded-full ${booking.color}`}
                  />

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {booking.room}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {booking.time}
                    </p>
                  </div>

                  <Badge
                    variant="outline"
                    className={
                      booking.status === "Chờ duyệt"
                        ? "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-400"
                        : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-400"
                    }
                  >
                    {booking.status}
                  </Badge>
                </div>
              ))}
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

            <Button variant="outline" size="sm">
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
                  {recentBookings.map((booking) => (
                    <tr
                      key={`${booking.room}-${booking.lecturer}`}
                      className="border-b last:border-0 transition-colors hover:bg-muted/40"
                    >
                      <td className="whitespace-nowrap px-4 py-4">
                        <div className="flex items-center gap-2">
                          <DoorOpen className="size-4 text-muted-foreground" />
                          <span className="font-medium">{booking.room}</span>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-muted-foreground">
                        {booking.lecturer}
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
      </main>
    </SidebarInset>
  );
}
