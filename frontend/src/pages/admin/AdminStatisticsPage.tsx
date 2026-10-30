// import { SiteHeader } from "@/components/site-header";
// import { SidebarInset } from "@/components/ui/sidebar";

// export function AdminStatisticsPage() {
//   return (
//     <SidebarInset>
//       <SiteHeader title="Thống kê" />
//     </SidebarInset>
//   );
// }

import { useEffect, useMemo, useRef, useState } from "react";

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
import { api } from "@/lib/api";
import { bookingService } from "@/services/booking.service";
import type { ApiResponse } from "@/types/api";
import type { BookingStatusCountData } from "@/types/api/booking";

const groupOptions = [
  { label: "Theo ngày", value: "day" },
  { label: "Theo tuần", value: "week" },
  { label: "Theo tháng", value: "month" },
] as const;

type GroupBy = (typeof groupOptions)[number]["value"];

interface UsageStatisticsData {
  groupBy: GroupBy;
  startAt: string;
  endAt: string;
  items: Array<{
    period: string;
    usageCount: number;
  }>;
}

interface RoomUsageItem {
  facilityId: string;
  code: string;
  name: string;
  bookingCount: number;
}

const initialBookingCounts: BookingStatusCountData = {
  total: 0,
  pending: 0,
  confirmed: 0,
  rejected: 0,
  cancelled: 0,
};

const getDateInputValue = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getDefaultDateRange = () => {
  const today = new Date();

  return {
    startAt: `${today.getFullYear()}-01-01`,
    endAt: getDateInputValue(today),
  };
};

const getExclusiveEndDate = (date: string) => {
  const endDate = new Date(`${date}T00:00:00Z`);
  endDate.setUTCDate(endDate.getUTCDate() + 1);

  return endDate.toISOString();
};

const formatPeriod = (period: string, groupBy: GroupBy) => {
  if (groupBy === "day") {
    return new Date(`${period}T12:00:00`).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
    });
  }

  if (groupBy === "week") {
    const [, year, week] = period.match(/^(\d{4})-W(\d{2})$/) ?? [];
    return year && week ? `Tuần ${Number(week)}/${year}` : period;
  }

  const [, year, month] = period.match(/^(\d{4})-(\d{2})$/) ?? [];
  return year && month ? `T${Number(month)}/${year}` : period;
};

export function AdminStatisticsPage() {
  const [groupBy, setGroupBy] = useState<GroupBy>("month");
  const [defaultDateRange] = useState(getDefaultDateRange);
  const [startAt, setStartAt] = useState(defaultDateRange.startAt);
  const [endAt, setEndAt] = useState(defaultDateRange.endAt);
  const [bookingCounts, setBookingCounts] =
    useState<BookingStatusCountData>(initialBookingCounts);
  const [usageData, setUsageData] = useState<UsageStatisticsData["items"]>([]);
  const [roomUsage, setRoomUsage] = useState<RoomUsageItem[]>([]);
  const [isBookingCountsLoading, setIsBookingCountsLoading] = useState(true);
  const [completedRangeKey, setCompletedRangeKey] = useState<string | null>(
    null,
  );
  const [bookingCountsError, setBookingCountsError] = useState<string | null>(
    null,
  );
  const [rangeError, setRangeError] = useState<{
    key: string;
    message: string;
  } | null>(null);
  const rangeRequestId = useRef(0);
  const rangeKey = `${startAt}|${endAt}|${groupBy}`;
  const isRangeLoading = completedRangeKey !== rangeKey;
  const rangeErrorMessage =
    rangeError?.key === rangeKey ? rangeError.message : null;

  useEffect(() => {
    let isActive = true;

    const loadBookingCounts = async () => {
      try {
        const response = await bookingService.getBookingStatusCount();

        if (!response.success || !response.data) {
          throw new Error("Booking statistics response did not contain data");
        }

        if (isActive) {
          setBookingCounts(response.data);
        }
      } catch (error) {
        console.error("Failed to load booking statistics:", error);

        if (isActive) {
          setBookingCountsError("Không thể tải thống kê trạng thái booking.");
        }
      } finally {
        if (isActive) {
          setIsBookingCountsLoading(false);
        }
      }
    };

    void loadBookingCounts();

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    if (!startAt || !endAt || startAt >= endAt) {
      return;
    }

    let isActive = true;
    const requestId = ++rangeRequestId.current;
    const currentRangeKey = `${startAt}|${endAt}|${groupBy}`;

    const loadRangeStatistics = async () => {
      try {
        const params = {
          startAt: new Date(`${startAt}T00:00:00Z`).toISOString(),
          endAt: getExclusiveEndDate(endAt),
        };
        const [usageResponse, roomResponse] = await Promise.all([
          api.get<ApiResponse<UsageStatisticsData>>("/statistics/usage", {
            params: { ...params, groupBy },
          }),
          api.get<ApiResponse<RoomUsageItem[]>>("/statistics/rooms", {
            params,
          }),
        ]);
        const usageResult = usageResponse.data;
        const roomResult = roomResponse.data;

        if (
          !usageResult.success ||
          !usageResult.data ||
          !roomResult.success ||
          !roomResult.data
        ) {
          throw new Error("Range statistics response did not contain data");
        }

        if (isActive && requestId === rangeRequestId.current) {
          setUsageData(usageResult.data.items);
          setRoomUsage(roomResult.data);
          setRangeError(null);
        }
      } catch (error) {
        console.error("Failed to load range statistics:", error);

        if (isActive && requestId === rangeRequestId.current) {
          setRangeError({
            key: currentRangeKey,
            message: "Không thể tải thống kê theo khoảng thời gian.",
          });
        }
      } finally {
        if (isActive && requestId === rangeRequestId.current) {
          setCompletedRangeKey(currentRangeKey);
        }
      }
    };

    void loadRangeStatistics();

    return () => {
      isActive = false;
    };
  }, [endAt, groupBy, startAt]);

  const bookingStats = [
    {
      title: "Tổng booking",
      value: bookingCounts.total,
      description: "Tất cả trạng thái · toàn hệ thống",
      icon: CalendarDays,
      color: "text-indigo-600",
      bg: "bg-indigo-50 dark:bg-indigo-950/40",
    },
    {
      title: "Đã xác nhận",
      value: bookingCounts.confirmed,
      description: "CONFIRMED",
      icon: CheckCircle2,
      color: "text-emerald-600",
      bg: "bg-emerald-50 dark:bg-emerald-950/40",
    },
    {
      title: "Bị từ chối",
      value: bookingCounts.rejected,
      description: "REJECTED",
      icon: XCircle,
      color: "text-red-600",
      bg: "bg-red-50 dark:bg-red-950/40",
    },
    {
      title: "Đã hủy",
      value: bookingCounts.cancelled,
      description: "CANCELLED",
      icon: Ban,
      color: "text-slate-600",
      bg: "bg-slate-100 dark:bg-slate-900",
    },
  ];

  const chartData = useMemo(
    () =>
      usageData.map((item) => ({
        label: formatPeriod(item.period, groupBy),
        value: item.usageCount,
      })),
    [groupBy, usageData],
  );
  const topRoomUsage = useMemo(
    () =>
      [...roomUsage]
        .sort((a, b) => b.bookingCount - a.bookingCount)
        .slice(0, 5),
    [roomUsage],
  );
  const maxUsage = Math.max(...chartData.map((item) => item.value), 0);
  const maxRoomUsage = Math.max(
    ...topRoomUsage.map((room) => room.bookingCount),
    0,
  );

  const statusData = [
    {
      label: "Chờ duyệt",
      value: bookingCounts.pending,
      color: "bg-amber-500",
      chartColor: "#f59e0b",
    },
    {
      label: "Đã xác nhận",
      value: bookingCounts.confirmed,
      color: "bg-emerald-500",
      chartColor: "#10b981",
    },
    {
      label: "Bị từ chối",
      value: bookingCounts.rejected,
      color: "bg-red-500",
      chartColor: "#ef4444",
    },
    {
      label: "Đã hủy",
      value: bookingCounts.cancelled,
      color: "bg-slate-400",
      chartColor: "#94a3b8",
    },
  ];

  const totalBookings = bookingCounts.total;
  let chartOffset = 0;
  const statusGradient = statusData
    .map((item) => {
      const start = chartOffset;
      chartOffset += totalBookings ? (item.value / totalBookings) * 100 : 0;

      return `${item.chartColor} ${start}% ${chartOffset}%`;
    })
    .join(", ");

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
                setStartAt(defaultDateRange.startAt);
                setEndAt(defaultDateRange.endAt);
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
                        {isBookingCountsLoading || bookingCountsError
                          ? "—"
                          : stat.value}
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

        {bookingCountsError && (
          <p role="alert" className="text-sm text-destructive">
            {bookingCountsError}
          </p>
        )}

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
              <p className="text-xs text-muted-foreground">
                Số booking đã xác nhận, nhóm theo ngày bắt đầu trong khoảng đã
                chọn.
              </p>
            </div>

            <Badge variant="outline">
              {groupOptions.find((item) => item.value === groupBy)?.label}
            </Badge>
          </CardHeader>

          <CardContent>
            {rangeErrorMessage ? (
              <p
                role="alert"
                className="py-12 text-center text-sm text-destructive"
              >
                {rangeErrorMessage}
              </p>
            ) : isRangeLoading ? (
              <p className="py-12 text-center text-sm text-muted-foreground">
                Đang tải xu hướng sử dụng...
              </p>
            ) : chartData.length === 0 ? (
              <p className="py-12 text-center text-sm text-muted-foreground">
                Không có booking đã xác nhận trong khoảng thời gian này.
              </p>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <div
                    className="flex h-64 min-w-full items-end gap-3 border-b border-l px-3 pb-2 pt-5 sm:gap-5"
                    style={{
                      minWidth:
                        groupBy === "day" && chartData.length > 14
                          ? `${chartData.length * 52}px`
                          : undefined,
                    }}
                  >
                    {chartData.map((item, index) => (
                      <div
                        key={usageData[index]?.period ?? item.label}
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
                </div>

                <div className="mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <span className="size-2 rounded-full bg-primary" />
                  Số booking đã xác nhận
                </div>
              </>
            )}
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
                      background:
                        totalBookings > 0
                          ? `conic-gradient(${statusGradient})`
                          : "conic-gradient(#e2e8f0 0% 100%)",
                    }}
                  >
                    <div className="flex size-28 flex-col items-center justify-center rounded-full bg-background">
                      <span className="text-2xl font-bold">
                        {isBookingCountsLoading || bookingCountsError
                          ? "—"
                          : totalBookings}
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
                          {isBookingCountsLoading || bookingCountsError
                            ? "—"
                            : item.value}
                        </p>

                        <p className="text-xs text-muted-foreground">
                          {isBookingCountsLoading || bookingCountsError
                            ? "—"
                            : totalBookings > 0
                              ? `${((item.value / totalBookings) * 100).toFixed(1)}%`
                              : "0.0%"}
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
                Booking đã xác nhận có thời gian giao với khoảng ngày đã chọn.
              </p>
            </CardHeader>

            <CardContent className="space-y-5">
              {rangeErrorMessage ? (
                <p
                  role="alert"
                  className="py-8 text-center text-sm text-destructive"
                >
                  {rangeErrorMessage}
                </p>
              ) : isRangeLoading ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  Đang tải thống kê phòng...
                </p>
              ) : roomUsage.length === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  Không có dữ liệu phòng trong khoảng thời gian này.
                </p>
              ) : (
                topRoomUsage.map((room) => (
                  <div key={room.facilityId} className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">
                        {room.name}{" "}
                        <span className="text-muted-foreground">
                          ({room.code})
                        </span>
                      </span>

                      <span className="tabular-nums text-muted-foreground">
                        {room.bookingCount} lượt
                      </span>
                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{
                          width:
                            maxRoomUsage > 0
                              ? `${(room.bookingCount / maxRoomUsage) * 100}%`
                              : "0%",
                        }}
                      />
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </section>

        {/* Ghi chú */}
        {/* <div className="flex items-start gap-3 rounded-lg border bg-muted/30 p-4">
          <Clock3 className="mt-0.5 size-5 shrink-0 text-muted-foreground" />

          <div className="space-y-1">
            <p className="text-sm font-medium">Lưu ý về số liệu thống kê</p>

            <p className="text-sm text-muted-foreground">
              Tổng booking và cơ cấu trạng thái lấy từ thống kê toàn hệ thống.
              Biểu đồ xu hướng đếm booking đã xác nhận theo thời điểm bắt đầu;
              thống kê phòng đếm booking đã xác nhận giao với khoảng ngày được
              chọn.
            </p>
          </div>
        </div> */}
      </main>
    </SidebarInset>
  );
}
