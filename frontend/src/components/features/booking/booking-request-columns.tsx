"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { BookingItem } from "@/types/api/booking";
import type { DataTableFeatures } from "@/types/data-table-features";
import { createColumnHelper } from "@tanstack/react-table";
import { Check, Eye, MoreHorizontal, X } from "lucide-react";
import { bookingStatusConfig } from "@/types/components";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/utils/formatDate";
import { formatBookingRange } from "@/utils/formatBookingRange";

const columnHelper = createColumnHelper<DataTableFeatures, BookingItem>();

interface Props {
  onView: (id: string) => void;
  onSelectedRow: (row: BookingItem) => void;
  onOpenApproveDialog: () => void;
  onOpenRejectDialog: () => void;
}

export const bookingRequestColumn = ({
  onView,
  onSelectedRow,
  onOpenApproveDialog,
  onOpenRejectDialog,
}: Props) =>
  columnHelper.columns([
    columnHelper.accessor("user.fullName", {
      id: "fullName",
      header: "Người đặt",
      cell(info) {
        const data = info.getValue();

        return (
          <div className="flex flex-col">
            <span>{data}</span>
            <span className="text-zinc-500">Giảng viên</span>
          </div>
        );
      },
    }),

    columnHelper.accessor(
      (row) => `${row.facility.code} ${row.facility.name}`,
      {
        id: "facility",
        header: "Phòng",
        cell: (info) => {
          const {
            facility: { code, name },
          } = info.row.original;

          return (
            <div className="flex flex-col">
              <span>{code}</span>
              <span className="text-zinc-500">{name}</span>
            </div>
          );
        },
      },
    ),

    columnHelper.accessor((row) => `${row.startAt} ${row.endAt}`, {
      id: "timeUse",
      header: "Thời gian sử dụng",
      cell: (info) => {
        const { startAt, endAt } = info.row.original;
        const { date, startTime, endTime } = formatBookingRange(startAt, endAt);
        const display = date + " " + startTime + " - " + endTime;

        return display;
      },
    }),

    columnHelper.accessor("purpose", {
      header: "Mục đích",
    }),

    columnHelper.accessor("status", {
      header: "Trạng thái",
      cell(info) {
        const data = bookingStatusConfig[info.getValue()];

        return (
          <Badge variant="outline" className={data.className}>
            {data.label}
          </Badge>
        );
      },
    }),

    columnHelper.accessor("createdAt", {
      header: "Ngày tạo",
      cell(info) {
        return formatDate(info.getValue());
      },
    }),

    columnHelper.display({
      id: "actions",
      cell(info) {
        const rowData = info.row.original;
        const isPending = rowData.status === "PENDING";

        return (
          <DropdownMenu>
            <DropdownMenuTrigger>
              <MoreHorizontal />
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem
                onClick={() => {
                  onView(rowData.id);
                  onSelectedRow(rowData);
                }}
              >
                <Eye />
                <span>Xem chi tiết</span>
              </DropdownMenuItem>
              {isPending && (
                <>
                  <DropdownMenuItem
                    onClick={() => {
                      onSelectedRow(rowData);
                      onOpenApproveDialog();
                    }}
                  >
                    <Check />
                    <span>Chấp nhận</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      onSelectedRow(rowData);
                      onOpenRejectDialog();
                    }}
                  >
                    <X />
                    <span>Từ chối</span>
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    }),
  ]);
