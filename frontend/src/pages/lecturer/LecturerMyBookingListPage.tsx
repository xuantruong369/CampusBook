import { SiteHeader } from "@/components/site-header";
import { SidebarInset } from "@/components/ui/sidebar";
import { bookingService } from "@/services/booking.service";
import type { Booking } from "@/types/api/booking";
import { useEffect, useState } from "react";
import { columns } from "./columns";
import { DataTable } from "@/components/common/data-table";
import BookingCalendar from "@/components/features/booking/BookingCalendar";

export function MyBookingListPage() {
  const [history, setHistory] = useState<Booking[]>([]);

  const loadBookingHistory = () => {
    bookingService
      .bookingHistory()
      .then((response) => {
        if (!response.data) {
          throw new Error("Lịch sử đặt phòng không có trong phản hồi.");
        }

        setHistory(response.data);
      })
      .catch((error) => console.error(error));
  };

  useEffect(() => {
    loadBookingHistory(); // Chạy lần đầu khi vào trang
  }, []);

  return (
    <SidebarInset>
      <SiteHeader title="Lịch đặt phòng" />

      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <section className="px-4 lg:px-6">
              <h2 className="mb-3 text-lg font-semibold">Lịch đặt</h2>
              <BookingCalendar
                bookings={history}
                onBookingClick={(booking) => {
                  console.log("Booking được chọn:", booking);
                }}
              />
            </section>

            <section className="px-4 lg:px-6">
              <h2 className="mb-3 text-lg font-semibold">Danh sách lịch đặt</h2>
              <DataTable
                columns={columns}
                data={history}
                onRefresh={loadBookingHistory}
                searchKey="facilityCode"
                searchPlaceholder="Tìm phòng..."
              />
            </section>
          </div>
        </div>
      </div>
    </SidebarInset>
  );
}
