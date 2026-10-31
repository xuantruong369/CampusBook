"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AccountRequestItem } from "@/types/api/account-request";
import { statusConfig } from "@/types/components";
import type { DataTableFeatures } from "@/types/data-table-features";
import { formatDate } from "@/utils/formatDate";
import { createColumnHelper } from "@tanstack/react-table";
import { Check, Eye, X } from "lucide-react";

const columnHelper = createColumnHelper<
  DataTableFeatures,
  AccountRequestItem
>();

export const accountRequestColumns = (
  onView: (id: string) => void,
  onSelectedRow: (row: AccountRequestItem) => void,
  onOpenApproveDialog: () => void,
  onOpenRejectDialog: () => void,
) =>
  columnHelper.columns([
    columnHelper.accessor((row) => `${row.fullName} ${row.email}`, {
      id: "requester",
      header: "Người yêu cầu",
      cell: (info) => {
        const { fullName, email } = info.row.original;

        return (
          <div className="flex flex-col">
            <span className="font-medium text-gray-900">{fullName}</span>
            <span className="text-sm text-gray-500">{email}</span>
          </div>
        );
      },
    }),

    columnHelper.accessor("employeeCode", {
      header: "Mã cán bộ",
    }),

    columnHelper.accessor("department", {
      header: "Khoa / Bộ môn",
    }),

    columnHelper.accessor("createdAt", {
      header: "Ngày gửi",
      cell(info) {
        return formatDate(info.getValue());
      },
    }),

    columnHelper.accessor("status", {
      header: "Trạng thái",
      cell(info) {
        const data = statusConfig[info.getValue()];

        return (
          <Badge variant="outline" className={data.className}>
            {data.label}
          </Badge>
        );
      },
    }),

    columnHelper.display({
      id: "actions",
      header: () => <div className="text-right">Thao tác</div>,
      cell: ({ row }) => {
        const request = row.original;
        const isPending = request.status === "PENDING";

        return (
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              size="icon"
              aria-label="Xem chi tiết"
              title="Xem chi tiết"
              onClick={() => {
                onView(request.id);
                onSelectedRow(request);
              }}
            >
              <Eye className="size-4" />
            </Button>

            {isPending && (
              <>
                <Button
                  variant="outline"
                  size="icon"
                  className="text-emerald-700 hover:bg-emerald-50"
                  aria-label="Phê duyệt"
                  title="Phê duyệt"
                  onClick={() => {
                    onSelectedRow(request);
                    onOpenApproveDialog();
                  }}
                >
                  <Check className="size-4" />
                </Button>

                <Button
                  variant="outline"
                  size="icon"
                  className="text-destructive"
                  aria-label="Từ chối"
                  title="Từ chối"
                  onClick={() => {
                    onSelectedRow(request);
                    onOpenRejectDialog();
                  }}
                >
                  <X className="size-4" />
                </Button>
              </>
            )}
          </div>
        );
      },
    }),
  ]);
