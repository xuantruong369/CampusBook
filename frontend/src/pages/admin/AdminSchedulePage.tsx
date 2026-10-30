import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import timeGridPlugin from "@fullcalendar/timegrid";
import viLocale from "@fullcalendar/core/locales/vi";
import type { DatesSetArg, EventInput } from "@fullcalendar/core";
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  RefreshCw,
  Search,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { SidebarInset } from "@/components/ui/sidebar";
import { BOOKING_STATUS } from "@/constants";
import { scheduleService } from "@/services/schedule.service";
import type { ScheduleListData } from "@/types/api/schedule";

import "@/components/features/booking/BookingCalendar.css";

interface ScheduleRange {
  start: Date;
  end: Date;
}

const isScheduleListData = (value: unknown): value is ScheduleListData => {
  if (!value || typeof value !== "object") {
    return false;
  }

  const schedule = value as Partial<ScheduleListData>;

  return (
    typeof schedule.bookingId === "string" &&
    typeof schedule.startAt === "string" &&
    typeof schedule.endAt === "string" &&
    typeof schedule.purpose === "string" &&
    typeof schedule.status === "string" &&
    !!schedule.facility &&
    typeof schedule.facility.id === "string" &&
    typeof schedule.facility.code === "string" &&
    typeof schedule.facility.name === "string" &&
    !!schedule.user &&
    typeof schedule.user.fullName === "string"
  );
};

const formatDateTime = (value: string) =>
  new Date(value).toLocaleString("vi-VN", {
    dateStyle: "long",
    timeStyle: "short",
  });

export function AdminSchedulePage() {
  const requestIdRef = useRef(0);
  const [schedules, setSchedules] = useState<ScheduleListData[]>([]);
  const [selectedSchedule, setSelectedSchedule] =
    useState<ScheduleListData | null>(null);
  const [activeRange, setActiveRange] = useState<ScheduleRange | null>(null);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSchedules = useCallback(async (range: ScheduleRange) => {
    const requestId = ++requestIdRef.current;
    setIsLoading(true);
    setError(null);
    setSelectedSchedule(null);

    try {
      const response = await scheduleService.shceduleList({
        from: range.start.toISOString(),
        to: range.end.toISOString(),
        status: BOOKING_STATUS.CONFIRMED,
      });

      if (!response.success || response.data === undefined) {
        throw new Error("Schedule response did not contain data");
      }

      const responseData: unknown = response.data;
      const records = Array.isArray(responseData)
        ? responseData
        : [responseData];

      if (!records.every(isScheduleListData)) {
        throw new Error("Schedule response has an invalid shape");
      }

      if (requestId === requestIdRef.current) {
        setSchedules(
          records.filter(
            (schedule) => schedule.status === BOOKING_STATUS.CONFIRMED,
          ),
        );
      }
    } catch (loadError) {
      console.error("Failed to load confirmed schedules:", loadError);

      if (requestId === requestIdRef.current) {
        setSchedules([]);
        setError("Không thể tải lịch sử dụng phòng. Vui lòng thử lại.");
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(
    () => () => {
      requestIdRef.current += 1;
    },
    [],
  );

  const handleDatesSet = useCallback(
    ({ start, end }: DatesSetArg) => {
      const range = { start, end };
      setActiveRange(range);
      void loadSchedules(range);
    },
    [loadSchedules],
  );

  const filteredSchedules = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("vi");

    return schedules.filter((schedule) =>
      `${schedule.facility.code} ${schedule.facility.name} ${schedule.user.fullName} ${schedule.purpose}`
        .toLocaleLowerCase("vi")
        .includes(query),
    );
  }, [schedules, search]);

  const calendarEvents = useMemo<EventInput[]>(
    () =>
      filteredSchedules.map((schedule) => ({
        id: schedule.bookingId,
        title: `${schedule.facility.code} · ${schedule.purpose}`,
        start: schedule.startAt,
        end: schedule.endAt,
        backgroundColor: "color-mix(in oklab, #10b981 12%, var(--background))",
        borderColor: "#10b981",
        textColor: "var(--foreground)",
        classNames: ["booking-selection-event"],
        extendedProps: { bookingId: schedule.bookingId },
      })),
    [filteredSchedules],
  );

  const roomCount = useMemo(
    () => new Set(schedules.map((schedule) => schedule.facility.id)).size,
    [schedules],
  );

  const handleEventClick = (bookingId: string) => {
    setSelectedSchedule(
      schedules.find((schedule) => schedule.bookingId === bookingId) ?? null,
    );
  };

  return (
    <SidebarInset>
      <SiteHeader title="Quản lý lịch sử dụng phòng" />

      <main className="admin-schedule-page mx-auto w-full max-w-[1600px] flex-1 space-y-6 p-4 md:space-y-7 md:p-6 xl:p-8">
        <style>{`
          .admin-schedule-calendar {
            --fc-border-color: var(--border);
            --fc-page-bg-color: var(--background);
            --fc-neutral-bg-color: var(--muted);
            --fc-neutral-text-color: var(--muted-foreground);
            --fc-today-bg-color: color-mix(in oklab, var(--primary) 5%, transparent);
            --fc-now-indicator-color: var(--primary);
          }
          .admin-schedule-calendar .fc {
            font-family: inherit;
            font-size: 0.875rem;
          }
          .admin-schedule-calendar .fc .fc-toolbar {
            align-items: center;
            flex-wrap: wrap;
            gap: 0.75rem;
            margin-bottom: 1rem;
            padding: 0.25rem 0.25rem 0.5rem;
          }
          .admin-schedule-calendar .fc .fc-toolbar-title {
            font-size: 1.05rem;
            font-weight: 600;
          }
          .admin-schedule-calendar .fc .fc-button-group {
            gap: 0.25rem;
          }
          .admin-schedule-calendar .fc .fc-button-primary {
            border: 1px solid var(--border);
            border-radius: calc(var(--radius) * 0.75);
            background: var(--background);
            color: var(--foreground);
            box-shadow: none;
            font-size: 0.8125rem;
            font-weight: 500;
            padding: 0.4rem 0.65rem;
            transition:
              background-color 150ms ease,
              color 150ms ease,
              border-color 150ms ease;
          }
          .admin-schedule-calendar .fc .fc-button-primary:hover {
            border-color: var(--border);
            background: var(--muted);
            color: var(--foreground);
          }
          .admin-schedule-calendar .fc .fc-button-primary:not(:disabled).fc-button-active {
            border-color: var(--primary);
            background: var(--primary);
            color: var(--primary-foreground);
          }
          .admin-schedule-calendar .fc .fc-col-header-cell {
            background: color-mix(in oklab, var(--muted) 50%, transparent);
            font-weight: 500;
          }
          .admin-schedule-calendar .fc .fc-col-header-cell-cushion {
            padding: 0.65rem 0.25rem;
            color: var(--foreground);
            font-size: 0.75rem;
            text-decoration: none;
          }
          .admin-schedule-calendar .fc .fc-timegrid-slot-label {
            color: var(--muted-foreground);
            font-size: 0.75rem;
          }
          .admin-schedule-calendar .fc .fc-event {
            border-radius: calc(var(--radius) * 0.6);
            padding: 2px 4px;
            cursor: pointer;
          }
          .admin-schedule-calendar .fc .booking-selection-event {
            border-inline-start-width: 4px;
            font-size: 0.75rem;
            font-weight: 600;
          }
          .admin-schedule-calendar .fc .fc-daygrid-day-number {
            color: var(--foreground);
            text-decoration: none;
          }
          @media (max-width: 640px) {
            .admin-schedule-calendar .fc .fc-toolbar {
              justify-content: center;
              gap: 0.625rem;
            }
            .admin-schedule-calendar .fc .fc-toolbar-chunk {
              display: flex;
              justify-content: center;
            }
            .admin-schedule-calendar .fc .fc-toolbar-chunk:nth-child(2) {
              order: -1;
              width: 100%;
            }
            .admin-schedule-calendar .fc .fc-toolbar-title {
              font-size: 0.95rem;
              text-align: center;
            }
          }
        `}</style>

        <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Quản lý lịch sử dụng phòng
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Theo dõi các lịch đặt đã được xác nhận theo ngày và khung giờ.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            className="w-full sm:w-auto"
            disabled={isLoading || !activeRange}
            onClick={() => {
              if (activeRange) {
                void loadSchedules(activeRange);
              }
            }}
          >
            <RefreshCw
              className={`size-4 ${isLoading ? "animate-spin" : ""}`}
            />
            Làm mới lịch
          </Button>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <Card className="transition-shadow hover:shadow-md">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Lịch đã xác nhận
                  </p>
                  <p className="text-3xl font-bold tracking-tight">
                    {isLoading ? "—" : schedules.length}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Trong khoảng thời gian đang xem
                  </p>
                </div>
                <div className="rounded-xl bg-indigo-50 p-3 dark:bg-indigo-950/40">
                  <CalendarDays className="size-5 text-indigo-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="transition-shadow hover:shadow-md">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    Phòng được sử dụng
                  </p>
                  <p className="text-3xl font-bold tracking-tight">
                    {isLoading ? "—" : roomCount}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Có lịch đã xác nhận
                  </p>
                </div>
                <div className="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-950/40">
                  <Building2 className="size-5 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="transition-shadow hover:shadow-md">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">Người sử dụng</p>
                  <p className="text-3xl font-bold tracking-tight">
                    {isLoading
                      ? "—"
                      : new Set(schedules.map((schedule) => schedule.user.fullName))
                          .size}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Người dùng có lịch trong kỳ
                  </p>
                </div>
                <div className="rounded-xl bg-sky-50 p-3 dark:bg-sky-950/40">
                  <Users className="size-5 text-sky-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        <Card>
          <CardHeader className="gap-4 border-b pb-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Clock3 className="size-4" />
                  </span>
                  Lịch theo thời gian
                </CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">
                  Chọn chế độ xem ngày, tuần hoặc tháng. Mỗi sự kiện hiển thị mã
                  phòng và mục đích sử dụng.
                </p>
              </div>
              <Badge variant="secondary" className="w-fit">
                {isLoading
                  ? "Đang tải lịch..."
                  : `${filteredSchedules.length} lịch trong chế độ xem`}
              </Badge>
            </div>
            <div className="relative w-full sm:max-w-sm">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Tìm phòng, người dùng, mục đích..."
                className="pl-9"
                aria-label="Tìm lịch đặt phòng"
              />
            </div>
          </CardHeader>

          <CardContent className="space-y-4 pt-5">
            {error ? (
              <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed px-5 py-12 text-center">
                <CalendarDays className="size-8 text-muted-foreground" />
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (activeRange) {
                      void loadSchedules(activeRange);
                    }
                  }}
                >
                  Thử tải lại
                </Button>
              </div>
            ) : (
              <div className="admin-schedule-calendar booking-calendar min-w-0 overflow-hidden rounded-md border bg-background p-2 text-foreground sm:p-3">
                <FullCalendar
                  plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
                  locale={viLocale}
                  timeZone="Asia/Ho_Chi_Minh"
                  initialView="timeGridWeek"
                  headerToolbar={{
                    left: "prev,next today",
                    center: "title",
                    right: "dayGridMonth,timeGridWeek,timeGridDay",
                  }}
                  buttonText={{
                    today: "Hôm nay",
                    month: "Tháng",
                    week: "Tuần",
                    day: "Ngày",
                  }}
                  datesSet={handleDatesSet}
                  height="auto"
                  allDaySlot={false}
                  slotMinTime="07:00:00"
                  slotMaxTime="21:30:00"
                  slotDuration="00:30:00"
                  slotLabelInterval="01:00"
                  scrollTime="07:00:00"
                  nowIndicator
                  events={calendarEvents}
                  eventTimeFormat={{
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: false,
                  }}
                  eventClick={(info) =>
                    handleEventClick(info.event.id)
                  }
                />
              </div>
            )}
            {!error && !isLoading && filteredSchedules.length === 0 && (
              <p
                aria-live="polite"
                className="rounded-xl border border-dashed px-4 py-8 text-center text-sm text-muted-foreground"
              >
                {search.trim()
                  ? "Không tìm thấy lịch khớp với từ khóa."
                  : "Không có lịch đã xác nhận trong khoảng thời gian này."}
              </p>
            )}
          </CardContent>
        </Card>

        <Dialog
          open={Boolean(selectedSchedule)}
          onOpenChange={(open) => {
            if (!open) {
              setSelectedSchedule(null);
            }
          }}
        >
          {selectedSchedule && (
            <DialogContent className="max-w-lg gap-0 overflow-hidden p-0">
              <div className="border-b bg-muted/20 p-5 pr-12 sm:p-6">
                <DialogHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Building2 className="size-5" />
                      </span>
                      <div className="min-w-0 space-y-1">
                        <DialogTitle className="truncate">
                          {selectedSchedule.facility.name}
                        </DialogTitle>
                        <DialogDescription>
                          Mã phòng: {selectedSchedule.facility.code}
                        </DialogDescription>
                      </div>
                    </div>
                    <Badge className="shrink-0 gap-1 rounded-full bg-emerald-600 px-3 text-white hover:bg-emerald-600">
                      <CheckCircle2 className="size-3.5" />
                      Đã xác nhận
                    </Badge>
                  </div>
                </DialogHeader>
              </div>

              <div className="grid gap-3 p-5 sm:p-6">
                <div className="rounded-xl border bg-card p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Thời gian sử dụng
                  </p>
                  <p className="mt-2 flex items-start gap-2 text-sm font-medium leading-6">
                    <Clock3 className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span>
                      {formatDateTime(selectedSchedule.startAt)} –{" "}
                      {new Date(selectedSchedule.endAt).toLocaleTimeString(
                        "vi-VN",
                        { hour: "2-digit", minute: "2-digit" },
                      )}
                    </span>
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl bg-muted/40 p-4">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Người sử dụng
                    </p>
                    <p className="mt-2 text-sm font-medium">
                      {selectedSchedule.user.fullName}
                    </p>
                  </div>
                  <div className="rounded-xl bg-muted/40 p-4">
                    <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      Phòng
                    </p>
                    <p className="mt-2 flex items-center gap-2 text-sm font-medium">
                      <MapPin className="size-4 shrink-0 text-primary" />
                      {selectedSchedule.facility.code}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl bg-muted/40 p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Mục đích sử dụng
                  </p>
                  <p className="mt-2 whitespace-pre-wrap text-sm font-medium leading-6">
                    {selectedSchedule.purpose}
                  </p>
                </div>
              </div>
            </DialogContent>
          )}
        </Dialog>
      </main>
    </SidebarInset>
  );
}
