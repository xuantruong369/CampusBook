import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import viLocale from "@fullcalendar/core/locales/vi";
import type { EventInput } from "@fullcalendar/core";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { BOOKING_STATUS } from "@/constants";
import type { Booking } from "@/types/api/booking";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import "./BookingCalendar.css";

type BookingCalendarView = "dayGridMonth" | "timeGridWeek" | "timeGridDay";

const viewLabels: Record<BookingCalendarView, string> = {
  dayGridMonth: "Tháng",
  timeGridWeek: "Tuần",
  timeGridDay: "Ngày",
};

interface BookingCalendarProps {
  bookings: Booking[];
  onBookingClick?: (booking: Booking) => void;
}

export default function BookingCalendar({
  bookings,
  onBookingClick,
}: BookingCalendarProps) {
  const calendarRef = useRef<FullCalendar | null>(null);
  const [currentView, setCurrentView] =
    useState<BookingCalendarView>("timeGridWeek");
  const [calendarTitle, setCalendarTitle] = useState("");

  const events: EventInput[] = bookings
    .filter((booking) => booking.status === BOOKING_STATUS.CONFIRMED)
    .map((booking) => ({
      id: booking.id,
      title: `${booking.facility.code} - ${booking.purpose}`,
      start: booking.startAt,
      end: booking.endAt,
      backgroundColor: "#16a34a",
      borderColor: "#16a34a",
      extendedProps: {
        booking,
      },
    }));

  return (
    <div className="booking-calendar min-w-0 overflow-hidden rounded-md border bg-background text-foreground">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b p-3">
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Khoảng thời gian trước"
            onClick={() => calendarRef.current?.getApi().prev()}
          >
            <ChevronLeft />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => calendarRef.current?.getApi().today()}
          >
            Hôm nay
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Khoảng thời gian tiếp theo"
            onClick={() => calendarRef.current?.getApi().next()}
          >
            <ChevronRight />
          </Button>
        </div>

        <h2 className="order-3 w-full text-center text-base font-semibold sm:order-none sm:w-auto sm:flex-1">
          {calendarTitle}
        </h2>

        <Select
          value={currentView}
          onValueChange={(view) => {
            if (
              view === "dayGridMonth" ||
              view === "timeGridWeek" ||
              view === "timeGridDay"
            ) {
              calendarRef.current?.getApi().changeView(view);
              setCurrentView(view);
            }
          }}
        >
          <SelectTrigger className="w-28" aria-label="Chọn chế độ xem lịch">
            <span>{viewLabels[currentView]}</span>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="dayGridMonth">Tháng</SelectItem>
            <SelectItem value="timeGridWeek">Tuần</SelectItem>
            <SelectItem value="timeGridDay">Ngày</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <FullCalendar
        ref={calendarRef}
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        locale={viLocale}
        timeZone="Asia/Ho_Chi_Minh"
        initialView="timeGridWeek"
        headerToolbar={false}
        datesSet={({ view }) => setCalendarTitle(view.title)}
        height="auto"
        allDaySlot={false}
        slotMinTime="07:00:00"
        slotMaxTime="21:30:00"
        slotDuration="00:30:00"
        scrollTime="07:00:00"
        nowIndicator
        events={events}
        eventTimeFormat={{
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }}
        eventClick={(info) => {
          const booking = info.event.extendedProps.booking as Booking;

          onBookingClick?.(booking);
        }}
      />
    </div>
  );
}
