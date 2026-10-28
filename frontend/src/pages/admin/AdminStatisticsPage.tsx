// import { SiteHeader } from "@/components/site-header";
// import { SidebarInset } from "@/components/ui/sidebar";

// export function AdminStatisticsPage() {
//   return (
//     <SidebarInset>
//       <SiteHeader title="Thống kê" />
//     </SidebarInset>
//   );
// }

import { useState } from "react";

import { SiteHeader } from "@/components/site-header";
import { SidebarInset } from "@/components/ui/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CalendarDays,
  CheckCircle2,
  XCircle,
  Ban,
  ChartNoAxesCombined,
  TrendingUp,
  Building2,
  RotateCcw,
  Clock3,
} from "lucide-react";

// Dữ liệu mẫu: thay bằng response từ API khi tích hợp.

const bookingStats = [
  {
    title: "Tổng booking",
    value: 356,
    description: "Tất cả trạng thái",
    icon: CalendarDays,
    color: "text-indigo-600",
    bg: "bg-indigo-50 dark:bg-indigo-950/40",
  },
  {
    title: "Đã xác nhận",
    value: 232,
    description: "CONFIRMED",
    icon: CheckCircle2,
    color: "text-emerald-600",
    bg: "bg-emerald-50 dark:bg-emerald-950/40",
  },
  {
    title: "Bị từ chối",
    value: 24,
    description: "REJECTED",
    icon: XCircle,
    color: "text-red-600",
    bg: "bg-red-50 dark:bg-red-950/40",
  },
  {
    title: "Đã hủy",
    value: 20,
    description: "CANCELLED",
    icon: Ban,
    color: "text-slate-600",
    bg: "bg-slate-100 dark:bg-slate-900",
  },
];

const usageData = {
  day: [
    { label: "08:00", value: 12 },
    { label: "10:00", value: 18 },
    { label: "12:00", value: 10 },
    { label: "14:00", value: 25 },
    { label: "16:00", value: 20 },
    { label: "18:00", value: 14 },
  ],
  week: [
    { label: "T2", value: 32 },
    { label: "T3", value: 45 },
    { label: "T4", value: 38 },
    { label: "T5", value: 55 },
    { label: "T6", value: 48 },
    { label: "T7", value: 25 },
    { label: "CN", value: 16 },
  ],
  month: [
    { label: "T1", value: 120 },
    { label: "T2", value: 135 },
    { label: "T3", value: 110 },
    { label: "T4", value: 142 },
    { label: "T5", value: 128 },
    { label: "T6", value: 150 },
  ],
};

const roomUsage = [
  { name: "A101", count: 42 },
  { name: "A102", count: 38 },
  { name: "B201", count: 55 },
  { name: "B203", count: 30 },
  { name: "C102", count: 47 },
];

const statusData = [
  {
    label: "Chờ duyệt",
    value: 80,
    color: "bg-amber-500",
    textColor: "text-amber-600",
  },
  {
    label: "Đã xác nhận",
    value: 232,
    color: "bg-emerald-500",
    textColor: "text-emerald-600",
  },
  {
    label: "Bị từ chối",
    value: 24,
    color: "bg-red-500",
    textColor: "text-red-600",
  },
  {
    label: "Đã hủy",
    value: 20,
    color: "bg-slate-400",
    textColor: "text-slate-500",
  },
];

const groupOptions = [
  { label: "Theo ngày", value: "day" },
  { label: "Theo tuần", value: "week" },
  { label: "Theo tháng", value: "month" },
] as const;

type GroupBy = keyof typeof usageData;

export function AdminStatisticsPage() {
  const [groupBy, setGroupBy] = useState<GroupBy>("month");

  const [startAt, setStartAt] = useState("2026-01-01");
  const [endAt, setEndAt] = useState("2026-06-30");

  const chartData = usageData[groupBy];
  const maxUsage = Math.max(...chartData.map((item) => item.value));
  const maxRoomUsage = Math.max(...roomUsage.map((room) => room.count));

  const totalBookings = statusData.reduce(
    (total, item) => total + item.value,
    0,
  );

  const formatDate = (date: string) =>
    date ? new Date(`${date}T00:00:00`).toLocaleDateString("vi-VN") : "";

  return (
    <SidebarInset>
      <SiteHeader title="Thống kê" />

      <main className="flex-1 space-y-6 p-4 md:p-6 lg:p-8">
        {/* Tiêu đề */}
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Thống kê hệ thống
          </h1>

          <p className="mt-1 text-sm text-muted-foreground">
            Phân tích hoạt động đặt phòng CampusBook.
          </p>
        </div>

        {/* Bộ lọc */}
        <Card>
          <CardContent className="flex flex-col gap-5 p-5 xl:flex-row xl:items-end xl:justify-between">
            <div className="space-y-3">
              <p className="text-sm font-medium">Khoảng thời gian</p>

              <div className="flex flex-wrap gap-2">
                {groupOptions.map((option) => (
                  <Button
                    key={option.value}
                    size="sm"
                    variant={groupBy === option.value ? "default" : "outline"}
                    onClick={() => setGroupBy(option.value)}
                  >
                    {option.label}
                  </Button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <label
                  htmlFor="startAt"
                  className="text-sm text-muted-foreground"
                >
                  Từ ngày
                </label>

                <input
                  id="startAt"
                  type="date"
                  value={startAt}
                  max={endAt}
                  onChange={(event) => setStartAt(event.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="endAt"
                  className="text-sm text-muted-foreground"
                >
                  Đến ngày
                </label>

                <input
                  id="endAt"
                  type="date"
                  value={endAt}
                  min={startAt}
                  onChange={(event) => setEndAt(event.target.value)}
                  className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            </div>

            <Button
              variant="outline"
              onClick={() => {
                setStartAt("2026-01-01");
                setEndAt("2026-06-30");
                setGroupBy("month");
              }}
            >
              <RotateCcw className="mr-2 size-4" />
              Đặt lại
            </Button>
          </CardContent>
        </Card>

        {/* Thẻ thống kê */}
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

        {/* Biểu đồ xu hướng */}
        <Card>
          <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingUp className="size-5 text-primary" />
                Xu hướng đặt phòng
              </CardTitle>

              <p className="text-sm text-muted-foreground">
                {formatDate(startAt)} – {formatDate(endAt)}
              </p>
            </div>

            <Badge variant="outline">
              {groupOptions.find((item) => item.value === groupBy)?.label}
            </Badge>
          </CardHeader>

          <CardContent>
            <div className="flex h-64 items-end gap-3 border-b border-l px-3 pb-2 pt-5 sm:gap-5">
              {chartData.map((item) => (
                <div
                  key={item.label}
                  className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
                >
                  <span className="text-xs font-medium tabular-nums">
                    {item.value}
                  </span>

                  <div className="flex h-full w-full items-end">
                    <div
                      className="w-full rounded-t-md bg-primary/80 transition-all hover:bg-primary"
                      style={{
                        height: `${(item.value / maxUsage) * 85}%`,
                        minHeight: "4px",
                      }}
                      title={`${item.label}: ${item.value}`}
                    />
                  </div>

                  <span className="text-xs text-muted-foreground">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <span className="size-2 rounded-full bg-primary" />
              Số lượt sử dụng phòng
            </div>
          </CardContent>
        </Card>

        {/* Biểu đồ trạng thái và lượt sử dụng từng phòng */}
        <section className="grid gap-6 xl:grid-cols-2">
          {/* Cơ cấu trạng thái */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ChartNoAxesCombined className="size-5 text-primary" />
                Cơ cấu trạng thái booking
              </CardTitle>
            </CardHeader>

            <CardContent>
              <div className="grid gap-6 sm:grid-cols-2 sm:items-center">
                <div className="flex justify-center">
                  <div
                    className="relative flex size-44 items-center justify-center rounded-full"
                    style={{
                      background: `conic-gradient(
                        #f59e0b 0% ${(80 / totalBookings) * 100}%,
                        #10b981 ${(80 / totalBookings) * 100}% ${((80 + 232) / totalBookings) * 100}%,
                        #ef4444 ${((80 + 232) / totalBookings) * 100}% ${((80 + 232 + 24) / totalBookings) * 100}%,
                        #94a3b8 ${((80 + 232 + 24) / totalBookings) * 100}% 100%
                      )`,
                    }}
                  >
                    <div className="flex size-28 flex-col items-center justify-center rounded-full bg-background">
                      <span className="text-2xl font-bold">
                        {totalBookings}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        Tổng booking
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  {statusData.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`size-2.5 rounded-full ${item.color}`}
                        />

                        <span className="text-sm">{item.label}</span>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-semibold tabular-nums">
                          {item.value}
                        </p>

                        <p className="text-xs text-muted-foreground">
                          {((item.value / totalBookings) * 100).toFixed(1)}%
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Lượt sử dụng theo phòng */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Building2 className="size-5 text-primary" />
                Lượt sử dụng theo phòng
              </CardTitle>

              <p className="text-sm text-muted-foreground">
                So sánh số lượt sử dụng giữa các phòng.
              </p>
            </CardHeader>

            <CardContent className="space-y-5">
              {roomUsage.map((room) => (
                <div key={room.name} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">Phòng {room.name}</span>

                    <span className="tabular-nums text-muted-foreground">
                      {room.count} lượt
                    </span>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{
                        width: `${(room.count / maxRoomUsage) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </section>

        {/* Ghi chú */}
        <div className="flex items-start gap-3 rounded-lg border bg-muted/30 p-4">
          <Clock3 className="mt-0.5 size-5 shrink-0 text-muted-foreground" />

          <div className="space-y-1">
            <p className="text-sm font-medium">Lưu ý về số liệu thống kê</p>

            <p className="text-sm text-muted-foreground">
              Các số liệu hiện tại là dữ liệu mẫu phục vụ thiết kế giao diện.
              Khi kết nối API, biểu đồ sẽ sử dụng dữ liệu thực tế theo khoảng
              thời gian được chọn.
            </p>
          </div>
        </div>
      </main>
    </SidebarInset>
  );
}
