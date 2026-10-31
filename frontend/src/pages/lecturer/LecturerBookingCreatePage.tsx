import { zodResolver } from "@hookform/resolvers/zod";
import FullCalendar from "@fullcalendar/react";
import interactionPlugin from "@fullcalendar/interaction";
import timeGridPlugin from "@fullcalendar/timegrid";
import type { DateSelectArg } from "@fullcalendar/core";
import viLocale from "@fullcalendar/core/locales/vi";
import axios from "axios";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarDays,
  Check,
  Clock3,
  DoorOpen,
  Info,
  MapPin,
  Search,
  Users,
  Wrench,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { toast } from "sonner";

import {
  BookingStepper,
  type BookingStep,
} from "@/components/features/booking/BookingStepper";
import "@/components/features/booking/BookingCalendar.css";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SidebarInset } from "@/components/ui/sidebar";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { api } from "@/lib/api";
import { ROUTES } from "@/constants";
import type {
  FacilityBookingType,
  FacilityStatus,
  FacilityType,
} from "@/constants";
import type { ApiResponse } from "@/types/api";

interface AvailableFacility {
  id: string;
  code: string;
  name: string;
  capacity: number | null;
  status: FacilityStatus;
}

interface AvailableFacilitiesData {
  startAt: string;
  endAt: string;
  facilities: AvailableFacility[];
}

interface RoomDetail {
  id: string;
  code: string;
  name: string;
  type: FacilityType;
  capacity: number | null;
  bookingType: FacilityBookingType;
  status: FacilityStatus;
  description: string | null;
  location: {
    code: string;
    name: string;
  } | null;
  floor: {
    floorNumber: number;
  } | null;
  equipments: Array<{
    id: string;
    name: string;
    quantity: number;
    description: string | null;
  }>;
}

interface CreateBookingData {
  id: string;
  status: "PENDING" | "CONFIRMED" | "REJECTED" | "CANCELLED";
  facilityId: string;
  userId: string;
  startAt: string;
  endAt: string;
  purpose: string;
  createdAt: string;
}

const bookingInformationSchema = z.object({
  purpose: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập mục đích sử dụng phòng.")
    .max(255, "Mục đích sử dụng không được vượt quá 255 ký tự."),
});

type BookingInformation = z.infer<typeof bookingInformationSchema>;

const ROOM_PAGE_SIZE = 6;

const getLocalDateValue = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getMaxBookingDate = () => {
  const date = new Date();
  date.setDate(date.getDate() + 30);

  return getLocalDateValue(date);
};

const toLocalDateTime = (date: string, time: string) =>
  new Date(`${date}T${time}:00`);

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("vi-VN", {
    weekday: "long",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

const facilityTypeLabels: Record<FacilityType, string> = {
  CLASSROOM: "Phòng học",
  LAB: "Phòng thực hành",
  HALL: "Hội trường",
  FOOTBALL_FIELD: "Sân bóng",
  BADMINTON_COURT: "Sân cầu lông",
  BASKETBALL_COURT: "Sân bóng rổ",
  OTHER: "Khác",
};

export function LecturerBookingCreatePage() {
  const navigate = useNavigate();
  const calendarRef = useRef<FullCalendar | null>(null);
  const [currentStep, setCurrentStep] = useState<BookingStep>(1);
  const [date, setDate] = useState(() => getLocalDateValue(new Date()));
  const [startTime, setStartTime] = useState("08:00");
  const [endTime, setEndTime] = useState("10:00");
  const [timeError, setTimeError] = useState<string | null>(null);
  const [availableFacilities, setAvailableFacilities] = useState<
    AvailableFacility[]
  >([]);
  const [roomDetails, setRoomDetails] = useState<RoomDetail[]>([]);
  const [selectedFacilityId, setSelectedFacilityId] = useState<string | null>(
    null,
  );
  const [search, setSearch] = useState("");
  const [roomPage, setRoomPage] = useState(1);
  const [isRoomsLoading, setIsRoomsLoading] = useState(false);
  const [roomError, setRoomError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  const {
    control,
    register,
    handleSubmit,
    trigger,
    getValues,
    formState: { errors },
  } = useForm<BookingInformation>({
    resolver: zodResolver(bookingInformationSchema),
    defaultValues: { purpose: "" },
    mode: "onTouched",
  });
  const purposeValue = useWatch({ control, name: "purpose" });

  useEffect(() => {
    if (date) {
      calendarRef.current?.getApi().gotoDate(`${date}T12:00:00`);
    }
  }, [date]);

  const selectedRoom =
    roomDetails.find((room) => room.id === selectedFacilityId) ?? null;

  const filteredRooms = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("vi");

    return roomDetails.filter((room) => {
      const location = room.location?.name ?? "";
      const floor = room.floor ? `tầng ${room.floor.floorNumber}` : "";
      const searchableText =
        `${room.name} ${room.code} ${room.type} ${location} ${floor}`.toLocaleLowerCase(
          "vi",
        );

      return searchableText.includes(query);
    });
  }, [roomDetails, search]);
  const roomPageCount = Math.ceil(filteredRooms.length / ROOM_PAGE_SIZE);
  const paginatedRooms = filteredRooms.slice(
    (roomPage - 1) * ROOM_PAGE_SIZE,
    roomPage * ROOM_PAGE_SIZE,
  );

  const loadAvailableRooms = useCallback(async () => {
    const startAt = toLocalDateTime(date, startTime);
    const endAt = toLocalDateTime(date, endTime);
    setIsRoomsLoading(true);
    setRoomError(null);
    setAvailableFacilities([]);
    setRoomDetails([]);
    setSelectedFacilityId(null);
    setRoomPage(1);

    try {
      const availabilityResponse = await api.get<
        ApiResponse<AvailableFacilitiesData>
      >("/schedule/available", {
        params: {
          startAt: startAt.toISOString(),
          endAt: endAt.toISOString(),
        },
      });

      if (
        !availabilityResponse.data.success ||
        !availabilityResponse.data.data
      ) {
        throw new Error("Availability response did not contain data");
      }

      const facilities = availabilityResponse.data.data.facilities;
      setAvailableFacilities(facilities);

      const details = await Promise.all(
        facilities.map(async (facility) => {
          const response = await api.get<ApiResponse<RoomDetail>>(
            `/rooms/${facility.id}`,
          );

          if (!response.data.success || !response.data.data) {
            throw new Error(`Room detail response missing for ${facility.id}`);
          }

          return response.data.data;
        }),
      );

      setRoomDetails(details);
    } catch (error) {
      console.error("Failed to load available rooms:", error);
      setRoomError("Không thể tải danh sách phòng phù hợp. Vui lòng thử lại.");
    } finally {
      setIsRoomsLoading(false);
    }
  }, [date, endTime, startTime]);

  const validateTimeSelection = () => {
    const startAt = toLocalDateTime(date, startTime);
    const endAt = toLocalDateTime(date, endTime);
    const now = new Date();
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 30);

    if (
      !date ||
      Number.isNaN(startAt.getTime()) ||
      Number.isNaN(endAt.getTime())
    ) {
      setTimeError("Vui lòng chọn ngày và thời gian hợp lệ.");
      return false;
    }

    if (startAt < now) {
      setTimeError("Thời gian bắt đầu không được nằm trong quá khứ.");
      return false;
    }

    if (startAt > maxDate) {
      setTimeError("Chỉ có thể đặt phòng trước tối đa 30 ngày.");
      return false;
    }

    if (endAt <= startAt) {
      setTimeError("Thời gian kết thúc phải sau thời gian bắt đầu.");
      return false;
    }

    const openingMinutes = 7 * 60;
    const closingMinutes = 21 * 60 + 30;
    const startMinutes = startAt.getHours() * 60 + startAt.getMinutes();
    const endMinutes = endAt.getHours() * 60 + endAt.getMinutes();

    if (
      startMinutes < openingMinutes ||
      startMinutes > closingMinutes ||
      endMinutes < openingMinutes ||
      endMinutes > closingMinutes
    ) {
      setTimeError("Thời gian sử dụng phải nằm trong khoảng 07:00–21:30.");
      return false;
    }

    setTimeError(null);
    return true;
  };

  const handleCalendarSelect = (selection: DateSelectArg) => {
    const selectedDate = selection.startStr.slice(0, 10);
    const selectedEndDate = selection.endStr.slice(0, 10);
    const selectedStartTime = selection.startStr.slice(11, 16);
    const selectedEndTime = selection.endStr.slice(11, 16);

    if (selectedDate !== selectedEndDate) {
      return;
    }

    setDate(selectedDate);
    setStartTime(selectedStartTime);
    setEndTime(selectedEndTime);
    setTimeError(null);
  };

  const allowCalendarSelection = (selection: {
    startStr: string;
    endStr: string;
  }) => {
    const selectedDate = selection.startStr.slice(0, 10);
    const selectedEndDate = selection.endStr.slice(0, 10);
    const selectedStartTime = selection.startStr.slice(11, 16);
    const selectedEndTime = selection.endStr.slice(11, 16);
    const today = getLocalDateValue(new Date());
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes(),
    ).padStart(2, "0")}`;

    return (
      selectedDate === selectedEndDate &&
      selectedDate >= today &&
      selectedDate <= maxDate &&
      selectedStartTime >= "07:00" &&
      selectedEndTime <= "21:30" &&
      selectedStartTime < selectedEndTime &&
      (selectedDate !== today || selectedStartTime > currentTime)
    );
  };

  const goToRoomSelection = () => {
    if (!validateTimeSelection()) {
      return;
    }

    setCurrentStep(2);
    void loadAvailableRooms();
  };

  const goToBookingInformation = () => {
    if (!selectedRoom) {
      return;
    }

    setCurrentStep(3);
  };

  const goToConfirmation = async () => {
    if (await trigger("purpose")) {
      setBookingError(null);
      setCurrentStep(4);
    }
  };

  const handleCreateBooking = async (information: BookingInformation) => {
    if (!selectedRoom || !validateTimeSelection()) {
      setCurrentStep(1);
      return;
    }

    setIsSubmitting(true);
    setBookingError(null);

    try {
      const response = await api.post<ApiResponse<CreateBookingData>>(
        "/bookings",
        {
          facilityId: selectedRoom.id,
          startAt: toLocalDateTime(date, startTime).toISOString(),
          endAt: toLocalDateTime(date, endTime).toISOString(),
          purpose: information.purpose.trim(),
        },
      );

      if (!response.data.success || !response.data.data) {
        throw new Error("Create booking response did not contain data");
      }

      toast.success(
        response.data.message ||
          `Đặt phòng thành công. Trạng thái: ${response.data.data.status}.`,
      );
      navigate(ROUTES.LECTURER.BOOKINGS.LIST, {
        state: { createdBooking: response.data.data },
      });
    } catch (error) {
      console.error("Failed to create booking:", error);

      if (axios.isAxiosError<{ message?: string }>(error)) {
        if (error.response?.status === 409) {
          setBookingError(
            "Phòng vừa được đặt trong khung giờ này. Vui lòng quay lại chọn thời gian hoặc phòng khác.",
          );
        } else {
          setBookingError(
            error.response?.data?.message ??
              "Không thể tạo yêu cầu đặt phòng. Vui lòng thử lại.",
          );
        }
      } else {
        setBookingError("Không thể tạo yêu cầu đặt phòng. Vui lòng thử lại.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const maxDate = getMaxBookingDate();

  return (
    <SidebarInset>
      <SiteHeader title="Đặt phòng" />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 p-4 md:p-6 lg:gap-7 lg:p-8">
        <section className="mx-auto w-full max-w-6xl">
          <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
                Tạo yêu cầu đặt phòng
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                Chọn khung giờ, tìm không gian phù hợp và gửi yêu cầu trong vài
                bước.
              </p>
            </div>
            <Badge variant="outline" className="w-fit rounded-full px-3 py-1">
              Bước {currentStep} / 4
            </Badge>
          </div>
        </section>

        <div className="mx-auto w-full max-w-6xl">
          <BookingStepper step={currentStep} />
        </div>

        <form
          className="mx-auto w-full max-w-6xl space-y-5"
          onSubmit={handleSubmit(handleCreateBooking)}
        >
          {currentStep === 1 && (
            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(280px,0.82fr)_minmax(0,1.18fr)] lg:gap-6">
              <div className="space-y-5">
                <Card className="min-w-0">
                  <CardHeader className="border-b pb-5">
                    <CardTitle className="flex items-center gap-2">
                      <CalendarDays className="size-5 text-primary" />
                      Chọn thời gian sử dụng
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Chọn ngày và khung giờ bạn cần sử dụng phòng.
                    </p>
                  </CardHeader>
                  <CardContent className="space-y-6 pt-5">
                    <Field>
                      <FieldLabel htmlFor="booking-date">
                        Ngày sử dụng
                      </FieldLabel>
                      <Input
                        id="booking-date"
                        type="date"
                        min={getLocalDateValue(new Date())}
                        max={maxDate}
                        value={date}
                        onChange={(event) => {
                          setDate(event.target.value);
                          setTimeError(null);
                        }}
                        required
                      />
                    </Field>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field>
                        <FieldLabel htmlFor="booking-start">
                          Thời gian bắt đầu
                        </FieldLabel>
                        <Input
                          id="booking-start"
                          type="time"
                          min="07:00"
                          max="21:30"
                          value={startTime}
                          onChange={(event) => {
                            setStartTime(event.target.value);
                            setTimeError(null);
                          }}
                          required
                        />
                      </Field>
                      <Field>
                        <FieldLabel htmlFor="booking-end">
                          Thời gian kết thúc
                        </FieldLabel>
                        <Input
                          id="booking-end"
                          type="time"
                          min="07:00"
                          max="21:30"
                          value={endTime}
                          onChange={(event) => {
                            setEndTime(event.target.value);
                            setTimeError(null);
                          }}
                          required
                        />
                      </Field>
                    </div>

                    {timeError && (
                      <p
                        role="alert"
                        className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
                      >
                        {timeError}
                      </p>
                    )}
                  </CardContent>
                </Card>

                <Card className="border-primary/20 bg-primary/[0.03]">
                  <CardContent className="space-y-4 p-5">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Clock3 className="size-4 text-primary" />
                      Khung giờ đã chọn
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">
                        {date ? formatDate(date) : "Chưa chọn ngày"}
                      </p>
                      <p className="mt-1 text-2xl font-semibold tracking-tight">
                        {startTime} – {endTime}
                      </p>
                    </div>
                    <div className="border-t border-primary/10 pt-3 text-sm leading-6 text-muted-foreground">
                      Danh sách phòng trống sẽ được tìm theo khung giờ này.
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="flex items-start gap-3 p-5">
                    <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <div className="space-y-1">
                      <p className="text-sm font-medium">Lưu ý đặt phòng</p>
                      <p className="text-sm leading-6 text-muted-foreground">
                        Có thể đặt trong vòng 30 ngày, từ 07:00 đến 21:30. Thời
                        gian kết thúc phải sau thời gian bắt đầu và trong cùng
                        ngày.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-5">
                <Card className="min-w-0">
                  <CardHeader className="border-b pb-4">
                    <CardTitle className="flex items-center gap-2">
                      <Clock3 className="size-5 text-primary" />
                      Chọn thời gian trên lịch
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Kéo trên lịch để chọn khoảng thời gian, mỗi ô tương ứng 30
                      phút.
                    </p>
                  </CardHeader>
                  <CardContent className="p-3 sm:p-4">
                    <div className="booking-calendar booking-calendar-selection min-w-0 overflow-hidden rounded-xl border bg-background text-foreground">
                      <FullCalendar
                        ref={calendarRef}
                        plugins={[timeGridPlugin, interactionPlugin]}
                        locale={viLocale}
                        timeZone="Asia/Ho_Chi_Minh"
                        initialView="timeGridWeek"
                        initialDate={date}
                        headerToolbar={{
                          left: "prev,next today",
                          center: "title",
                          right: "timeGridWeek,timeGridDay",
                        }}
                        buttonText={{
                          today: "Hôm nay",
                          week: "Tuần",
                          day: "Ngày",
                        }}
                        height={520}
                        allDaySlot={false}
                        slotMinTime="07:00:00"
                        slotMaxTime="21:30:00"
                        slotDuration="00:30:00"
                        slotLabelInterval="01:00"
                        dayHeaderFormat={{
                          weekday: "short",
                          day: "numeric",
                        }}
                        scrollTime="07:00:00"
                        nowIndicator
                        selectable
                        selectMirror
                        selectAllow={allowCalendarSelection}
                        select={handleCalendarSelect}
                        events={[
                          {
                            title: "Khung giờ đang chọn",
                            start: `${date}T${startTime}:00`,
                            end: `${date}T${endTime}:00`,
                            classNames: ["booking-selection-event"],
                            backgroundColor:
                              "color-mix(in oklab, var(--primary) 14%, var(--background))",
                            borderColor: "var(--primary)",
                            textColor: "var(--primary)",
                          },
                        ]}
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <Card>
              <CardHeader className="gap-4 border-b pb-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div className="space-y-1">
                    <CardTitle className="flex items-center gap-2">
                      <DoorOpen className="size-5 text-primary" />
                      Chọn phòng
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Phòng trống vào {date ? formatDate(date) : ""},{" "}
                      {startTime}–{endTime}.
                    </p>
                  </div>
                  <Badge variant="secondary" className="w-fit">
                    {isRoomsLoading
                      ? "Đang tìm phòng"
                      : `${filteredRooms.length} phòng phù hợp`}
                  </Badge>
                </div>
                <div className="relative w-full sm:max-w-sm">
                  <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value);
                      setRoomPage(1);
                    }}
                    placeholder="Tìm theo tên phòng, mã, cơ sở..."
                    className="pl-9"
                    aria-label="Tìm phòng"
                  />
                </div>
              </CardHeader>

              <CardContent className="space-y-4 pt-5">
                {isRoomsLoading ? (
                  <div className="py-12 text-center text-sm text-muted-foreground">
                    Đang tìm phòng còn trống...
                  </div>
                ) : roomError ? (
                  <div className="space-y-3 py-8 text-center">
                    <p role="alert" className="text-sm text-destructive">
                      {roomError}
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => void loadAvailableRooms()}
                    >
                      Thử tải lại
                    </Button>
                  </div>
                ) : availableFacilities.length === 0 ? (
                  <div className="rounded-xl border border-dashed px-6 py-12 text-center">
                    <DoorOpen className="mx-auto size-8 text-muted-foreground" />
                    <h2 className="mt-3 font-medium">Không có phòng phù hợp</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Hãy quay lại và chọn ngày hoặc khung giờ khác.
                    </p>
                  </div>
                ) : filteredRooms.length === 0 ? (
                  <p className="py-10 text-center text-sm text-muted-foreground">
                    Không tìm thấy phòng khớp với từ khóa.
                  </p>
                ) : (
                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {paginatedRooms.map((room) => {
                      const isSelected = room.id === selectedFacilityId;

                      return (
                        <button
                          key={room.id}
                          type="button"
                          aria-pressed={isSelected}
                          onClick={() => setSelectedFacilityId(room.id)}
                          className={`flex h-full flex-col rounded-xl border p-4 text-left transition-all hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                            isSelected
                              ? "border-primary bg-primary/[0.04] ring-1 ring-primary"
                              : "bg-card"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                <Building2 className="size-5" />
                              </div>
                              <div className="min-w-0">
                                <h2 className="truncate font-semibold">
                                  {room.name}
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                  {room.code}
                                </p>
                              </div>
                            </div>
                            <span
                              className={`flex size-6 shrink-0 items-center justify-center rounded-full border ${
                                isSelected
                                  ? "border-primary bg-primary text-primary-foreground"
                                  : "border-border text-transparent"
                              }`}
                            >
                              <Check className="size-3.5" />
                            </span>
                          </div>

                          <div className="mt-4 flex flex-wrap gap-2">
                            <Badge variant="secondary">
                              {facilityTypeLabels[room.type]}
                            </Badge>
                            <Badge variant="outline">
                              {room.status === "ACTIVE"
                                ? "Đang hoạt động"
                                : room.status}
                            </Badge>
                          </div>

                          <div className="mt-4 space-y-2.5 text-sm text-muted-foreground">
                            <p className="flex items-center gap-2">
                              <Users className="size-4" />
                              {room.capacity === null
                                ? "Chưa cập nhật sức chứa"
                                : `Tối đa ${room.capacity} người`}
                            </p>
                            <p className="flex items-center gap-2">
                              <MapPin className="size-4" />
                              {room.location?.name ?? "Chưa cập nhật cơ sở"}
                              {room.floor
                                ? ` · Tầng ${room.floor.floorNumber}`
                                : ""}
                            </p>
                            <p className="flex items-center gap-2">
                              <Wrench className="size-4" />
                              {room.equipments.length
                                ? room.equipments
                                    .map((equipment) => equipment.name)
                                    .join(", ")
                                : "Chưa có thông tin thiết bị"}
                            </p>
                          </div>

                          <p className="mt-4 border-t pt-3 text-xs leading-5 text-muted-foreground">
                            Hình thức đặt:{" "}
                            {room.bookingType === "AUTO"
                              ? "Tự động xác nhận"
                              : room.bookingType === "APPROVAL"
                                ? "Chờ Admin phê duyệt"
                                : room.bookingType}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}

                {!isRoomsLoading &&
                  !roomError &&
                  filteredRooms.length > 0 &&
                  roomPageCount > 1 && (
                    <nav
                      aria-label="Phân trang danh sách phòng"
                      className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <p className="text-sm text-muted-foreground">
                        Hiển thị {(roomPage - 1) * ROOM_PAGE_SIZE + 1}–
                        {Math.min(
                          roomPage * ROOM_PAGE_SIZE,
                          filteredRooms.length,
                        )}{" "}
                        trong {filteredRooms.length} phòng
                      </p>
                      <div className="flex items-center justify-between gap-3 sm:justify-end">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={roomPage === 1}
                          onClick={() =>
                            setRoomPage((page) => Math.max(1, page - 1))
                          }
                        >
                          <ArrowLeft className="size-4" />
                          Trước
                        </Button>
                        <span
                          aria-live="polite"
                          className="min-w-20 text-center text-sm text-muted-foreground"
                        >
                          Trang {roomPage} / {roomPageCount}
                        </span>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={roomPage === roomPageCount}
                          onClick={() =>
                            setRoomPage((page) =>
                              Math.min(roomPageCount, page + 1),
                            )
                          }
                        >
                          Sau
                          <ArrowRight className="size-4" />
                        </Button>
                      </div>
                    </nav>
                  )}
              </CardContent>
            </Card>
          )}

          {currentStep === 3 && (
            <Card>
              <CardHeader className="border-b pb-5">
                <CardTitle className="flex items-center gap-2">
                  <Info className="size-5 text-primary" />
                  Thông tin đặt phòng
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Kiểm tra thông tin phòng và cho biết mục đích sử dụng.
                </p>
              </CardHeader>
              <CardContent className="pt-5">
                {selectedRoom && (
                  <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(320px,1.15fr)]">
                    <div className="grid gap-x-6 gap-y-5 rounded-xl border bg-muted/20 p-5 sm:grid-cols-2 lg:grid-cols-1">
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Phòng đã chọn
                        </p>
                        <p className="mt-1 font-medium">
                          {selectedRoom.name} ({selectedRoom.code})
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Cơ sở / tầng
                        </p>
                        <p className="mt-1 font-medium">
                          {selectedRoom.location?.name ?? "Chưa cập nhật"}
                          {selectedRoom.floor
                            ? ` · Tầng ${selectedRoom.floor.floorNumber}`
                            : ""}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Ngày sử dụng
                        </p>
                        <p className="mt-1 font-medium">
                          {date ? formatDate(date) : ""}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Thời gian
                        </p>
                        <p className="mt-1 font-medium">
                          {startTime} – {endTime}
                        </p>
                      </div>
                    </div>

                    <Field>
                      <FieldLabel htmlFor="booking-purpose">
                        Mục đích sử dụng
                      </FieldLabel>
                      <Textarea
                        id="booking-purpose"
                        placeholder="Ví dụ: Giảng dạy học phần..."
                        maxLength={255}
                        rows={5}
                        aria-invalid={Boolean(errors.purpose)}
                        {...register("purpose")}
                      />
                      <div className="flex items-start justify-between gap-3">
                        {errors.purpose ? (
                          <FieldDescription className="text-destructive">
                            {errors.purpose.message}
                          </FieldDescription>
                        ) : (
                          <FieldDescription>
                            Nhập mục đích sử dụng để Admin có thêm thông tin xử
                            lý.
                          </FieldDescription>
                        )}
                        <span className="shrink-0 text-xs text-muted-foreground">
                          {purposeValue?.length ?? 0}/255
                        </span>
                      </div>
                    </Field>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {currentStep === 4 && (
            <Card>
              <CardHeader className="border-b pb-5">
                <CardTitle className="flex items-center gap-2">
                  <Check className="size-5 text-primary" />
                  Xác nhận đặt phòng
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Kiểm tra lại thông tin trước khi gửi yêu cầu.
                </p>
              </CardHeader>
              <CardContent className="pt-5">
                {selectedRoom && (
                  <div className="grid items-start gap-5 lg:grid-cols-[minmax(260px,0.8fr)_minmax(0,1.2fr)]">
                    <div className="flex items-start gap-4 rounded-xl h-full border bg-card p-5">
                      <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <DoorOpen className="size-6" />
                      </div>
                      <div>
                        <h2 className="font-semibold">{selectedRoom.name}</h2>
                        <p className="text-sm text-muted-foreground">
                          Mã phòng: {selectedRoom.code}
                        </p>
                        <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="size-4" />
                          {selectedRoom.location?.name ?? "Chưa cập nhật cơ sở"}
                          {selectedRoom.floor
                            ? ` · Tầng ${selectedRoom.floor.floorNumber}`
                            : ""}
                        </p>
                      </div>
                    </div>

                    <dl className="grid gap-x-6 gap-y-5 rounded-xl bg-muted/30 p-5 sm:grid-cols-2">
                      <div>
                        <dt className="text-xs text-muted-foreground">
                          Ngày sử dụng
                        </dt>
                        <dd className="mt-1 font-medium">
                          {date ? formatDate(date) : ""}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted-foreground">
                          Thời gian
                        </dt>
                        <dd className="mt-1 flex items-center gap-2 font-medium">
                          <Clock3 className="size-4 text-muted-foreground" />
                          {startTime} – {endTime}
                        </dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="text-xs text-muted-foreground">
                          Mục đích sử dụng
                        </dt>
                        <dd className="mt-1 whitespace-pre-wrap font-medium">
                          {getValues("purpose")}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted-foreground">
                          Hình thức phê duyệt
                        </dt>
                        <dd className="mt-1 font-medium">
                          {selectedRoom.bookingType === "AUTO"
                            ? "Tự động xác nhận"
                            : selectedRoom.bookingType === "APPROVAL"
                              ? "Chờ Admin phê duyệt"
                              : selectedRoom.bookingType}
                        </dd>
                      </div>
                    </dl>
                  </div>
                )}

                {bookingError && (
                  <p
                    role="alert"
                    className="mt-5 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
                  >
                    {bookingError}
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          <div className="flex flex-col-reverse justify-between gap-3 rounded-xl border bg-background p-3 shadow-sm sm:flex-row sm:p-4">
            {currentStep > 1 && (
              <Button
                type="button"
                variant="outline"
                className="w-full sm:w-auto sm:min-w-32"
                disabled={isSubmitting}
                onClick={() =>
                  setCurrentStep((step) => (step - 1) as BookingStep)
                }
              >
                <ArrowLeft className="size-4" />
                Quay lại
              </Button>
            )}

            {currentStep === 1 && (
              <Button
                type="button"
                className="w-full sm:w-auto sm:min-w-44"
                onClick={goToRoomSelection}
              >
                Tìm phòng phù hợp
                <ArrowRight className="size-4" />
              </Button>
            )}
            {currentStep === 2 && (
              <Button
                type="button"
                disabled={!selectedRoom || isRoomsLoading}
                className="w-full sm:w-auto sm:min-w-32"
                onClick={goToBookingInformation}
              >
                Tiếp tục
                <ArrowRight className="size-4" />
              </Button>
            )}
            {currentStep === 3 && (
              <Button
                type="button"
                className="w-full sm:w-auto sm:min-w-40"
                onClick={() => void goToConfirmation()}
              >
                Xem xác nhận
                <ArrowRight className="size-4" />
              </Button>
            )}
            {currentStep === 4 && (
              <Button
                type="submit"
                className="w-full sm:w-auto sm:min-w-48"
                disabled={isSubmitting || !selectedRoom}
              >
                {isSubmitting ? "Đang gửi yêu cầu..." : "Xác nhận đặt phòng"}
                {!isSubmitting && <Check className="size-4" />}
              </Button>
            )}
          </div>
        </form>
      </main>
    </SidebarInset>
  );
}
