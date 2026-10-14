import { useMemo, useState } from "react";
import FullCalendar from "@fullcalendar/react";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import type { DateSelectArg } from "@fullcalendar/core";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  DoorOpen,
  Info,
  MapPin,
  Monitor,
  Pencil,
  Users,
} from "lucide-react";
import "./bookings.css";

type BookingStep = 1 | 2 | 3 | 4;

type Facility = {
  id: string;
  code: string;
  name: string;
  building: "A" | "B" | "C";
  floor: number;
  capacity: number;
  equipment: string[];
  bookingType: "AUTO" | "APPROVAL";
};

type ExistingBooking = {
  id: string;
  facilityId: string;
  date: string;
  start: string;
  end: string;
  status: "PENDING" | "CONFIRMED" | "REJECTED" | "CANCELLED";
};

type TimeSlot = { name: string; start: string; end: string };

const timeSlots: TimeSlot[] = [
  { name: "Ca 1", start: "07:00", end: "09:00" },
  { name: "Ca 2", start: "09:00", end: "11:00" },
  { name: "Ca 3", start: "11:00", end: "13:00" },
  { name: "Ca 4", start: "13:00", end: "15:00" },
  { name: "Ca 5", start: "15:00", end: "17:00" },
  { name: "Ca 6", start: "17:00", end: "19:00" },
];

const facilities: Facility[] = [
  {
    id: "1",
    code: "A.201",
    name: "Phòng học A.201",
    building: "A",
    floor: 2,
    capacity: 60,
    equipment: ["Máy chiếu", "Bảng", "Điều hòa"],
    bookingType: "AUTO",
  },
  {
    id: "2",
    code: "A.202",
    name: "Phòng học A.202",
    building: "A",
    floor: 2,
    capacity: 45,
    equipment: ["Máy chiếu", "Bảng"],
    bookingType: "APPROVAL",
  },
  {
    id: "3",
    code: "B.103",
    name: "Phòng học B.103",
    building: "B",
    floor: 1,
    capacity: 80,
    equipment: ["Máy chiếu", "Điều hòa", "Máy tính"],
    bookingType: "AUTO",
  },
  {
    id: "4",
    code: "B.204",
    name: "Phòng học B.204",
    building: "B",
    floor: 2,
    capacity: 40,
    equipment: ["Bảng", "Điều hòa"],
    bookingType: "APPROVAL",
  },
  {
    id: "5",
    code: "C.101",
    name: "Phòng học C.101",
    building: "C",
    floor: 1,
    capacity: 100,
    equipment: ["Máy chiếu", "Máy tính", "Điều hòa"],
    bookingType: "AUTO",
  },
];

// Dữ liệu minh họa. Khi tích hợp API, thay bằng booking của đúng ngày đã chọn.
const sampleBookings: ExistingBooking[] = [
  {
    id: "b1",
    facilityId: "1",
    date: "2026-10-15",
    start: "07:00",
    end: "09:00",
    status: "CONFIRMED",
  },
  {
    id: "b2",
    facilityId: "2",
    date: "2026-10-15",
    start: "09:00",
    end: "11:00",
    status: "PENDING",
  },
  {
    id: "b3",
    facilityId: "3",
    date: "2026-10-15",
    start: "13:00",
    end: "15:00",
    status: "CONFIRMED",
  },
  {
    id: "b4",
    facilityId: "4",
    date: "2026-10-15",
    start: "15:00",
    end: "17:00",
    status: "CONFIRMED",
  },
];

function localDateString(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function formatDate(date: string) {
  if (!date) return "";
  return new Date(`${date}T12:00:00`).toLocaleDateString("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function toMinutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function timeRange(start: string, end: string) {
  return `${start} – ${end}`;
}

function StepIcon({ step }: { step: number }) {
  if (step === 1) return <CalendarDays size={17} />;
  if (step === 2) return <DoorOpen size={17} />;
  if (step === 3) return <Info size={17} />;
  return <CheckCircle2 size={17} />;
}

export default function BookingsPage() {
  const [step, setStep] = useState<BookingStep>(1);
  const [date, setDate] = useState(localDateString());
  const [startTime, setStartTime] = useState("08:00");
  const [endTime, setEndTime] = useState("10:00");
  const [selectedFacilityId, setSelectedFacilityId] = useState<string | null>(
    null,
  );
  const [purpose, setPurpose] = useState("");
  const [search, setSearch] = useState("");
  const [building, setBuilding] = useState("all");
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const selectedFacility = facilities.find(
    (facility) => facility.id === selectedFacilityId,
  );

  const availableFacilities = useMemo(
    () =>
      facilities.filter((facility) => {
        const query = search.trim().toLocaleLowerCase();
        const matchesSearch =
          !query ||
          facility.name.toLocaleLowerCase().includes(query) ||
          facility.code.toLocaleLowerCase().includes(query);
        const matchesBuilding =
          building === "all" || facility.building === building;
        const requestedStart = toMinutes(startTime);
        const requestedEnd = toMinutes(endTime);
        const hasConflict = sampleBookings.some((booking) => {
          if (booking.facilityId !== facility.id || booking.date !== date)
            return false;
          if (booking.status !== "PENDING" && booking.status !== "CONFIRMED")
            return false;
          return (
            requestedStart < toMinutes(booking.end) &&
            requestedEnd > toMinutes(booking.start)
          );
        });
        return matchesSearch && matchesBuilding && !hasConflict;
      }),
    [date, startTime, endTime, search, building],
  );

  const calendarEvents = useMemo(() => {
    const events = sampleBookings
      .filter(
        (booking) =>
          booking.date === date &&
          (booking.status === "PENDING" || booking.status === "CONFIRMED"),
      )
      .map((booking) => ({
        id: booking.id,
        title: `${booking.status === "PENDING" ? "Chờ duyệt" : "Đã đặt"} · ${facilities.find((facility) => facility.id === booking.facilityId)?.code ?? ""}`,
        start: `${date}T${booking.start}:00`,
        end: `${date}T${booking.end}:00`,
        backgroundColor: booking.status === "PENDING" ? "#fff4df" : "#f1f5f9",
        borderColor: booking.status === "PENDING" ? "#f0c36d" : "#cbd5e1",
        textColor: booking.status === "PENDING" ? "#92400e" : "#475569",
      }));
    events.push({
      id: "selected-time",
      title: "Khung giờ đang chọn",
      start: `${date}T${startTime}:00`,
      end: `${date}T${endTime}:00`,
      backgroundColor: "#e0e7ff",
      borderColor: "#818cf8",
      textColor: "#3730a3",
    });
    return events;
  }, [date, startTime, endTime]);

  function updateTimeRange(start: string, end: string) {
    setStartTime(start);
    setEndTime(end);
    setSelectedFacilityId(null);
    setError("");
  }

  function handleCalendarSelect(selection: DateSelectArg) {
    const start = selection.start;
    const end = selection.end;
    const startValue = `${String(start.getHours()).padStart(2, "0")}:${String(start.getMinutes()).padStart(2, "0")}`;
    const endValue = `${String(end.getHours()).padStart(2, "0")}:${String(end.getMinutes()).padStart(2, "0")}`;
    setDate(localDateString(start));
    updateTimeRange(startValue, endValue);
  }

  function validateTime() {
    if (!date) return "Vui lòng chọn ngày đặt phòng.";
    if (date < localDateString()) return "Không thể đặt phòng vào ngày đã qua.";
    if (startTime >= endTime) return "Giờ kết thúc phải sau giờ bắt đầu.";
    if (startTime < "07:00" || endTime > "21:30")
      return "Thời gian đặt phòng phải nằm trong khoảng 07:00–21:30.";
    return "";
  }

  function continueToRooms() {
    const validationError = validateTime();
    if (validationError) {
      setError(validationError);
      return;
    }
    setError("");
    setStep(2);
  }

  function continueToDetails() {
    if (!selectedFacility) {
      setError("Vui lòng chọn một phòng.");
      return;
    }
    setError("");
    setStep(3);
  }

  function continueToConfirmation() {
    if (!purpose.trim()) {
      setError("Vui lòng nhập mục đích sử dụng phòng.");
      return;
    }
    setError("");
    setStep(4);
  }

  function resetBooking() {
    setStep(1);
    setDate(localDateString());
    setStartTime("08:00");
    setEndTime("10:00");
    setSelectedFacilityId(null);
    setPurpose("");
    setSearch("");
    setBuilding("all");
    setError("");
    setSubmitted(false);
  }

  if (submitted && selectedFacility) {
    return (
      <div className="booking-page flex min-h-screen items-center justify-center p-6">
        <section className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 size={34} />
          </div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Đã hoàn tất bước xác nhận
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-500">
            Đây là giao diện demo. Yêu cầu chưa được lưu vì chưa kết nối API tạo
            booking.
          </p>
          <div className="mt-6 space-y-2 rounded-xl bg-slate-50 p-4 text-left text-sm">
            <p>
              <span className="text-slate-500">Phòng:</span>{" "}
              <strong>{selectedFacility.name}</strong>
            </p>
            <p>
              <span className="text-slate-500">Ngày:</span> {formatDate(date)}
            </p>
            <p>
              <span className="text-slate-500">Thời gian:</span>{" "}
              {timeRange(startTime, endTime)}
            </p>
            <p>
              <span className="text-slate-500">Mục đích:</span> {purpose}
            </p>
          </div>
          <button
            type="button"
            onClick={resetBooking}
            className="booking-primary mt-6"
          >
            <CalendarDays size={17} /> Đặt phòng khác
          </button>
        </section>
      </div>
    );
  }

  return (
    <div className="booking-page min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen">
        <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:flex lg:flex-col">
          <div className="flex h-16 items-center gap-3 border-b border-slate-100 px-6">
            <div className="flex size-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <CalendarDays size={20} />
            </div>
            <span className="text-lg font-bold tracking-tight">CampusBook</span>
          </div>
          <div className="px-4 py-6">
            <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Không gian làm việc
            </p>
            <nav className="space-y-1">
              <a href="/lecturer" className="booking-nav-link">
                <Monitor size={18} />
                Tổng quan
              </a>
              <a
                href="/lecturer/bookings"
                className="booking-nav-link booking-nav-active"
              >
                <CalendarDays size={18} />
                Đặt phòng
              </a>
              <a href="/lecturer/bookings" className="booking-nav-link">
                <Clock3 size={18} />
                Lịch của tôi
              </a>
              <a href="/lecturer/bookings" className="booking-nav-link">
                <DoorOpen size={18} />
                Phòng học
              </a>
            </nav>
          </div>
          <div className="mt-auto border-t border-slate-100 p-4">
            <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
              <div className="flex size-10 items-center justify-center rounded-full bg-indigo-100 font-semibold text-indigo-700">
                GV
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">Giảng viên</p>
                <p className="text-xs text-slate-500">Tài khoản CampusBook</p>
              </div>
            </div>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8">
            <div>
              <p className="text-xs text-slate-500">Giảng viên / Đặt phòng</p>
              <h1 className="mt-0.5 text-sm font-semibold sm:text-base">
                Đăng ký sử dụng phòng
              </h1>
            </div>
            <button
              type="button"
              aria-label="Thông báo"
              className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <Bell size={19} />
              <span className="absolute right-2 top-2 size-2 rounded-full bg-indigo-600" />
            </button>
          </header>

          <div className="mx-auto max-w-[1440px] p-4 sm:p-8">
            <div className="mb-7">
              <h2 className="text-2xl font-bold tracking-tight">Đặt phòng</h2>
              <p className="mt-2 text-sm text-slate-500">
                Thực hiện theo từng bước để đăng ký sử dụng phòng học.
              </p>
            </div>

            <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
              <div className="mx-auto flex max-w-4xl items-start">
                {(
                  ["Thời gian", "Chọn phòng", "Thông tin", "Xác nhận"] as const
                ).map((label, index) => {
                  const number = index + 1;
                  const active = step === number;
                  const completed = step > number;
                  return (
                    <div
                      key={label}
                      className="booking-step relative flex flex-1 flex-col items-center"
                    >
                      {index > 0 && (
                        <div
                          className={`absolute right-1/2 top-5 h-0.5 w-full ${completed ? "bg-indigo-600" : "bg-slate-200"}`}
                        />
                      )}
                      <div
                        className={`relative z-10 flex size-10 items-center justify-center rounded-full border text-sm font-semibold ${active ? "border-indigo-600 bg-indigo-600 text-white ring-4 ring-indigo-50" : completed ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-200 bg-white text-slate-400"}`}
                      >
                        {completed ? (
                          <Check size={18} />
                        ) : (
                          <StepIcon step={number} />
                        )}
                      </div>
                      <span
                        className={`mt-3 text-center text-xs font-medium sm:text-sm ${active || completed ? "text-indigo-700" : "text-slate-400"}`}
                      >
                        {label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {step === 1 && (
              <section className="grid items-start gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                  <div className="mb-6">
                    <h3 className="font-semibold">Thời gian sử dụng</h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Chọn ngày và khung giờ bạn cần.
                    </p>
                  </div>
                  <div className="space-y-5">
                    <div>
                      <label
                        htmlFor="booking-date"
                        className="mb-2 block text-sm font-medium"
                      >
                        Ngày đặt
                      </label>
                      <input
                        id="booking-date"
                        type="date"
                        min={localDateString()}
                        value={date}
                        onChange={(event) => {
                          setDate(event.target.value);
                          setSelectedFacilityId(null);
                          setError("");
                        }}
                        className="booking-input"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="start-time"
                          className="mb-2 block text-sm font-medium"
                        >
                          Giờ bắt đầu
                        </label>
                        <input
                          id="start-time"
                          type="time"
                          min="07:00"
                          max="21:00"
                          step={1800}
                          value={startTime}
                          onChange={(event) =>
                            updateTimeRange(event.target.value, endTime)
                          }
                          className="booking-input"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="end-time"
                          className="mb-2 block text-sm font-medium"
                        >
                          Giờ kết thúc
                        </label>
                        <input
                          id="end-time"
                          type="time"
                          min="07:30"
                          max="21:30"
                          step={1800}
                          value={endTime}
                          onChange={(event) =>
                            updateTimeRange(startTime, event.target.value)
                          }
                          className="booking-input"
                        />
                      </div>
                    </div>
                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <label className="text-sm font-medium">
                          Chọn nhanh theo ca
                        </label>
                        <span className="text-xs text-slate-400">6 ca</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        {timeSlots.map((slot) => {
                          const active =
                            startTime === slot.start && endTime === slot.end;
                          return (
                            <button
                              key={slot.name}
                              type="button"
                              onClick={() =>
                                updateTimeRange(slot.start, slot.end)
                              }
                              className={`rounded-lg border p-3 text-left transition ${active ? "border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500" : "border-slate-200 hover:border-indigo-300 hover:bg-slate-50"}`}
                            >
                              <span
                                className={`block text-sm font-semibold ${active ? "text-indigo-700" : "text-slate-800"}`}
                              >
                                {slot.name}
                              </span>
                              <span className="mt-1 block text-xs text-slate-500">
                                {timeRange(slot.start, slot.end)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div className="flex gap-2 rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-500">
                      <Info className="mt-0.5 shrink-0" size={16} />
                      <p>
                        Có thể chọn ca nhanh hoặc thay đổi giờ trực tiếp. Thời
                        gian đặt phải nằm trong khoảng 07:00–21:30.
                      </p>
                    </div>
                    {error && (
                      <p role="alert" className="text-sm text-red-600">
                        {error}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={continueToRooms}
                      className="booking-primary w-full"
                    >
                      Tiếp tục chọn phòng <ArrowRight size={17} />
                    </button>
                  </div>
                </div>

                <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-semibold">Lịch theo ngày</h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {formatDate(date)}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                      <span className="flex items-center gap-2">
                        <span className="size-3 rounded-sm border border-indigo-300 bg-indigo-100" />
                        Khung giờ đã chọn
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="size-3 rounded-sm border border-slate-300 bg-slate-100" />
                        Đã đặt
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="size-3 rounded-sm border border-amber-300 bg-amber-100" />
                        Chờ duyệt
                      </span>
                    </div>
                  </div>
                  <div className="booking-calendar">
                    <FullCalendar
                      key={date}
                      plugins={[timeGridPlugin, interactionPlugin]}
                      initialView="timeGridDay"
                      initialDate={date}
                      headerToolbar={false}
                      events={calendarEvents}
                      selectable
                      selectMirror
                      select={handleCalendarSelect}
                      allDaySlot={false}
                      nowIndicator
                      slotMinTime="07:00:00"
                      slotMaxTime="21:30:00"
                      slotDuration="00:30:00"
                      slotLabelInterval="01:00"
                      height="auto"
                      expandRows
                      dayHeaderFormat={{
                        weekday: "long",
                        day: "2-digit",
                        month: "2-digit",
                      }}
                      slotLabelFormat={{
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: false,
                      }}
                      eventTimeFormat={{
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: false,
                      }}
                      eventDisplay="block"
                      eventOverlap={false}
                      validRange={{ start: localDateString() }}
                    />
                  </div>
                  <p className="mt-4 text-xs leading-5 text-slate-500">
                    Lịch đang sử dụng dữ liệu minh họa. Khi tích hợp API, chỉ
                    hiển thị booking thuộc ngày được chọn.
                  </p>
                </div>
              </section>
            )}

            {step === 2 && (
              <section className="space-y-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="font-semibold">Thời gian đã chọn</h3>
                      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-600">
                        <span className="flex items-center gap-2">
                          <CalendarDays size={16} />
                          {formatDate(date)}
                        </span>
                        <span className="flex items-center gap-2">
                          <Clock3 size={16} />
                          {timeRange(startTime, endTime)}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="booking-secondary"
                    >
                      <Pencil size={15} />
                      Thay đổi
                    </button>
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                  <div className="mb-5">
                    <h3 className="font-semibold">Chọn phòng khả dụng</h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Phòng có lịch PENDING hoặc CONFIRMED giao với khung giờ đã
                      chọn sẽ không xuất hiện.
                    </p>
                  </div>
                  <div className="mb-5 grid gap-3 sm:grid-cols-2">
                    <input
                      type="search"
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Tìm theo tên hoặc mã phòng..."
                      className="booking-input"
                    />
                    <select
                      value={building}
                      onChange={(event) => setBuilding(event.target.value)}
                      className="booking-input"
                    >
                      <option value="all">Tất cả tòa nhà</option>
                      <option value="A">Tòa A</option>
                      <option value="B">Tòa B</option>
                      <option value="C">Tòa C</option>
                    </select>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-y border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                          <th className="px-4 py-3 font-medium">Phòng</th>
                          <th className="px-4 py-3 font-medium">Vị trí</th>
                          <th className="px-4 py-3 font-medium">Sức chứa</th>
                          <th className="px-4 py-3 font-medium">Thiết bị</th>
                          <th className="px-4 py-3 text-right font-medium">
                            Chọn
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {availableFacilities.map((facility) => {
                          const active = selectedFacilityId === facility.id;
                          return (
                            <tr
                              key={facility.id}
                              onClick={() => {
                                setSelectedFacilityId(facility.id);
                                setError("");
                              }}
                              className={`cursor-pointer border-b border-slate-100 transition ${active ? "bg-indigo-50/70" : "hover:bg-slate-50"}`}
                            >
                              <td className="px-4 py-4">
                                <div className="flex items-center gap-3">
                                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                                    <DoorOpen size={19} />
                                  </div>
                                  <div>
                                    <p className="font-medium text-slate-900">
                                      {facility.name}
                                    </p>
                                    <p className="mt-1 text-xs text-slate-500">
                                      {facility.code}
                                    </p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-4 text-slate-600">
                                <span className="flex items-center gap-1.5">
                                  <MapPin size={15} />
                                  Tòa {facility.building} · Tầng{" "}
                                  {facility.floor}
                                </span>
                              </td>
                              <td className="px-4 py-4 text-slate-600">
                                <span className="flex items-center gap-1.5">
                                  <Users size={15} />
                                  {facility.capacity} người
                                </span>
                              </td>
                              <td className="px-4 py-4">
                                <div className="flex max-w-52 flex-wrap gap-1.5">
                                  {facility.equipment.map((item) => (
                                    <span
                                      key={item}
                                      className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600"
                                    >
                                      {item}
                                    </span>
                                  ))}
                                </div>
                              </td>
                              <td className="px-4 py-4 text-right">
                                <span
                                  className={`inline-flex size-6 items-center justify-center rounded-full border ${active ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300 text-transparent"}`}
                                >
                                  <Check size={14} />
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  {availableFacilities.length === 0 && (
                    <div className="py-12 text-center">
                      <DoorOpen className="mx-auto text-slate-300" size={32} />
                      <p className="mt-3 text-sm font-medium">
                        Không tìm thấy phòng phù hợp
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Hãy thay đổi thời gian hoặc bộ lọc phòng.
                      </p>
                    </div>
                  )}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm text-slate-500">
                      {availableFacilities.length} phòng khả dụng theo dữ liệu
                      mẫu
                    </p>
                    {error && (
                      <p role="alert" className="text-sm text-red-600">
                        {error}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex flex-col-reverse justify-between gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="booking-secondary"
                  >
                    <ArrowLeft size={17} />
                    Quay lại
                  </button>
                  <button
                    type="button"
                    onClick={continueToDetails}
                    className="booking-primary"
                  >
                    Tiếp tục <ArrowRight size={17} />
                  </button>
                </div>
              </section>
            )}

            {step === 3 && selectedFacility && (
              <section className="mx-auto max-w-3xl space-y-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold">
                      Thông tin đặt phòng
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Kiểm tra thông tin và nhập mục đích sử dụng.
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-200 p-4 sm:p-5">
                    <div className="flex items-start gap-4">
                      <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                        <DoorOpen size={23} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-lg font-semibold">
                          {selectedFacility.name}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          Mã phòng: {selectedFacility.code}
                        </p>
                        <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-600">
                          <MapPin size={15} />
                          Tòa {selectedFacility.building} · Tầng{" "}
                          {selectedFacility.floor}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        aria-label="Thay đổi phòng"
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                      >
                        <Pencil size={17} />
                      </button>
                    </div>
                    <div className="my-5 border-t border-slate-100" />
                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <p className="text-xs text-slate-500">Ngày sử dụng</p>
                        <p className="mt-2 flex items-center gap-2 text-sm font-medium">
                          <CalendarDays size={17} className="text-slate-400" />
                          {formatDate(date)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">
                          Thời gian sử dụng
                        </p>
                        <p className="mt-2 flex items-center gap-2 text-sm font-medium">
                          <Clock3 size={17} className="text-slate-400" />
                          {timeRange(startTime, endTime)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Sức chứa</p>
                        <p className="mt-2 flex items-center gap-2 text-sm font-medium">
                          <Users size={17} className="text-slate-400" />
                          {selectedFacility.capacity} người
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">
                          Thiết bị có sẵn
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {selectedFacility.equipment.map((item) => (
                            <span
                              key={item}
                              className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600"
                            >
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Hình thức đặt</p>
                        <p className="mt-2 text-sm font-medium">
                          {selectedFacility.bookingType === "AUTO"
                            ? "Tự động xác nhận"
                            : "Cần Admin phê duyệt"}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="mt-6">
                    <label
                      htmlFor="booking-purpose"
                      className="mb-2 block text-sm font-medium"
                    >
                      Mục đích sử dụng <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      id="booking-purpose"
                      value={purpose}
                      onChange={(event) => {
                        setPurpose(event.target.value);
                        setError("");
                      }}
                      rows={4}
                      maxLength={500}
                      placeholder="Ví dụ: Giảng dạy học phần Lập trình Web..."
                      className="booking-textarea"
                    />
                    <p className="mt-2 text-right text-xs text-slate-400">
                      {purpose.length}/500 ký tự
                    </p>
                  </div>
                  {error && (
                    <p role="alert" className="mt-3 text-sm text-red-600">
                      {error}
                    </p>
                  )}
                </div>
                <div className="flex flex-col-reverse justify-between gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="booking-secondary"
                  >
                    <ArrowLeft size={17} />
                    Quay lại
                  </button>
                  <button
                    type="button"
                    onClick={continueToConfirmation}
                    className="booking-primary"
                  >
                    Tiếp tục xác nhận <ArrowRight size={17} />
                  </button>
                </div>
              </section>
            )}

            {step === 4 && selectedFacility && (
              <section className="mx-auto max-w-3xl space-y-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
                  <div className="mb-6">
                    <div className="flex size-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                      <CheckCircle2 size={25} />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold">
                      Xác nhận thông tin đặt phòng
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Kiểm tra lần cuối trước khi gửi yêu cầu.
                    </p>
                  </div>
                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 px-4 sm:px-5">
                    <div className="flex items-start justify-between gap-4 py-4">
                      <div>
                        <p className="text-xs text-slate-500">Phòng học</p>
                        <p className="mt-1.5 font-semibold">
                          {selectedFacility.name}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          {selectedFacility.code} · Tòa{" "}
                          {selectedFacility.building}, tầng{" "}
                          {selectedFacility.floor}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(2)}
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                        aria-label="Sửa phòng"
                      >
                        <Pencil size={16} />
                      </button>
                    </div>
                    <div className="flex items-start justify-between gap-4 py-4">
                      <div>
                        <p className="text-xs text-slate-500">Ngày sử dụng</p>
                        <p className="mt-1.5 text-sm font-medium">
                          {formatDate(date)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                        aria-label="Sửa thời gian"
                      >
                        <Pencil size={16} />
                      </button>
                    </div>
                    <div className="py-4">
                      <p className="text-xs text-slate-500">
                        Thời gian sử dụng
                      </p>
                      <p className="mt-1.5 text-sm font-medium">
                        {timeRange(startTime, endTime)}
                      </p>
                    </div>
                    <div className="py-4">
                      <p className="text-xs text-slate-500">Sức chứa</p>
                      <p className="mt-1.5 text-sm font-medium">
                        {selectedFacility.capacity} người
                      </p>
                    </div>
                    <div className="py-4">
                      <p className="text-xs text-slate-500">Thiết bị có sẵn</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {selectedFacility.equipment.map((item) => (
                          <span
                            key={item}
                            className="rounded-md bg-slate-100 px-2.5 py-1.5 text-xs text-slate-600"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="py-4">
                      <p className="text-xs text-slate-500">Mục đích sử dụng</p>
                      <p className="mt-1.5 whitespace-pre-wrap text-sm leading-6">
                        {purpose}
                      </p>
                      <button
                        type="button"
                        onClick={() => setStep(3)}
                        className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                      >
                        <Pencil size={13} />
                        Sửa thông tin
                      </button>
                    </div>
                  </div>
                  <div className="mt-5 flex gap-3 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-800">
                    <Info className="mt-0.5 shrink-0" size={18} />
                    <p>
                      {selectedFacility.bookingType === "AUTO"
                        ? "Theo cấu hình mẫu, phòng này tự động xác nhận sau khi backend chấp nhận yêu cầu."
                        : "Theo cấu hình mẫu, yêu cầu này cần Admin phê duyệt trước khi được xác nhận."}{" "}
                      Trạng thái cuối cùng phải do backend trả về.
                    </p>
                  </div>
                  {error && (
                    <p role="alert" className="mt-3 text-sm text-red-600">
                      {error}
                    </p>
                  )}
                </div>
                <div className="flex flex-col-reverse justify-between gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="booking-secondary"
                  >
                    <ArrowLeft size={17} />
                    Quay lại
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubmitted(true)}
                    className="booking-primary"
                  >
                    <CheckCircle2 size={17} />
                    Xác nhận đặt phòng
                  </button>
                </div>
              </section>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
