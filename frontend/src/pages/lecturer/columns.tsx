"use client";

import { Button } from "@/components/ui/button";
import { bookingService } from "@/services/booking.service";
import type { Booking } from "@/types/api/booking";
import type { DataTableFeatures } from "@/types/data-table-features";
import { createColumnHelper } from "@tanstack/react-table";
import React from "react";

const columnHelper = createColumnHelper<DataTableFeatures, Booking>();

export const columns = columnHelper.columns([
  // 1. Cột Phòng - Làm nổi bật chữ tên phòng
  columnHelper.accessor("facility.code", {
    id: "facilityCode",
    header: "Phòng",
    cell: ({ getValue }) => {
      return (
        <span className="font-semibold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-md text-xs border border-slate-200">
          {getValue()}
        </span>
      );
    },
  }),

  // 2. Cột Thời gian bắt đầu - Format đẹp mắt
  columnHelper.accessor("startAt", {
    header: "Thời gian bắt đầu",
    cell: ({ getValue }) => {
      const date = new Date(getValue());
      const timeStr = date.toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      });
      const dateStr = date.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
      return (
        <div className="flex flex-col gap-0.5">
          <span className="font-medium text-slate-800">{timeStr}</span>
          <span className="text-xs text-slate-400">{dateStr}</span>
        </div>
      );
    },
  }),

  // 3. Cột Thời gian kết thúc - Format đẹp mắt
  columnHelper.accessor("endAt", {
    header: "Thời gian kết thúc",
    cell: ({ getValue }) => {
      const date = new Date(getValue());
      const timeStr = date.toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      });
      const dateStr = date.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
      return (
        <div className="flex flex-col gap-0.5">
          <span className="font-medium text-slate-800">{timeStr}</span>
          <span className="text-xs text-slate-400">{dateStr}</span>
        </div>
      );
    },
  }),

  // 4. Cột Mục đích sử dụng - Cắt bớt nếu chữ quá dài và chỉnh màu chữ mềm hơn
  columnHelper.accessor("purpose", {
    header: "Mục đích sử dụng",
    cell: ({ getValue }) => {
      return (
        <span className="text-slate-600 font-normal max-w-[250px] block truncate">
          {getValue()}
        </span>
      );
    },
  }),

  // 5. Cột Trạng thái - Tạo Badge màu sắc theo chuẩn thiết kế
  columnHelper.accessor("status", {
    header: "Trạng thái",
    cell: ({ getValue }) => {
      const status: string = getValue();

      // Cấu hình màu sắc tương ứng cho từng trạng thái cụ thể
      let badgeStyles = "bg-slate-100 text-slate-700 border-slate-200"; // Mặc định
      let statusText = status;

      if (status === "CONFIRMED") {
        badgeStyles = "bg-emerald-50 text-emerald-700 border-emerald-200/60";
        statusText = "Đã xác nhận";
      } else if (status === "PENDING") {
        badgeStyles = "bg-amber-50 text-amber-700 border-amber-200/60";
        statusText = "Chờ duyệt";
      } else if (status === "CANCELLED") {
        badgeStyles = "bg-rose-50 text-rose-700 border-rose-200/60";
        statusText = "Đã hủy";
      }

      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${badgeStyles}`}
        >
          {/* Chấm tròn nhỏ trang trí phía trước chữ */}
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          {statusText}
        </span>
      );
    },
  }),

  columnHelper.display({
    id: "actions",
    cell: ({ row, table }) => {
      const booking = row.original;
      const [isPending, setIsPending] = React.useState(false);

      // Thao tác kiểm tra Business Rules (BR-BOOKING-024 & BR-BOOKING-025)
      const isCancelableStatus =
        booking.status === "PENDING" || booking.status === "CONFIRMED";
      const isTimeValid = new Date() < new Date(booking.startAt);
      const canCancel = isCancelableStatus && isTimeValid;

      const handleCancel = async () => {
        if (
          !window.confirm("Bạn có chắc chắn muốn hủy lịch đặt phòng này không?")
        )
          return;

        setIsPending(true); // Khóa nút bấm chống trùng lặp (Anti double-click)
        try {
          const res = await bookingService.cancelBooking(booking.id);
          if (res.success) {
            alert("Hủy đặt phòng thành công!");
            // Gọi hàm làm mới dữ liệu tổng từ Table Meta
            (table.options.meta as any)?.onRefresh();
          }
        } catch (error: any) {
          // Hiển thị thông báo lỗi từ các mã lỗi 400, 401, 403, 409 trong tài liệu API
          alert(
            error.response?.data?.message ||
              "Hủy phòng thất bại. Vui lòng thử lại!",
          );
        } finally {
          setIsPending(false); // Mở khóa nút bấm
        }
      };

      // Nếu trạng thái đã là CANCELLED hoặc REJECTED thì không cần hiển thị nút
      if (!isCancelableStatus)
        return (
          <span className="text-xs text-slate-400 font-medium">
            Không thể tác vụ
          </span>
        );

      return (
        <Button
          variant="destructive"
          size="sm"
          onClick={handleCancel}
          disabled={!canCancel || isPending}
          className="h-8 px-3 text-xs"
        >
          {isPending ? "Đang xử lý..." : "Hủy phòng"}
        </Button>
      );
    },
  }),
]);
