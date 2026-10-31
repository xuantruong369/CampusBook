"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { UserStatus } from "@/constants";
import type { LecturerItem } from "@/types/api/lecturer";
import { userStatusConfig } from "@/types/components";
import type { DataTableFeatures } from "@/types/data-table-features";
import { formatPhoneNumber } from "@/utils/formatPhoneNumber";
import { createColumnHelper } from "@tanstack/react-table";
import { Unlock, Lock, MoreHorizontal } from "lucide-react";

const columnHelper = createColumnHelper<DataTableFeatures, LecturerItem>();
type ToggleStatusCallback = (id: string, currentStatus: UserStatus) => void;

export const lecturerColumns = (onToggleStatus: ToggleStatusCallback) =>
  columnHelper.columns([
    columnHelper.accessor("employeeCode", {
      header: "Mã cán bộ",
    }),
    columnHelper.accessor("fullName", {
      header: "Họ và tên",
    }),
    columnHelper.accessor("email", {
      header: "Email",
    }),
    columnHelper.accessor("phone", {
      header: "Số điện thoại",
      cell(info) {
        return formatPhoneNumber(info.getValue());
      },
    }),
    columnHelper.accessor("department", {
      header: "Khoa / Bộ môn",
    }),
    columnHelper.accessor("status", {
      header: "Trạng thái",
      cell(info) {
        const data = userStatusConfig[info.getValue()];

        return (
          <Badge variant="outline" className={data.className}>
            {data.label}
          </Badge>
        );
      },
    }),
    columnHelper.display({
      id: "actions",
      cell(info) {
        const rowData = info.row.original;
        const isActive = rowData.status === "ACTIVE";

        return (
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Mở menu</span>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[160px]">
              <DropdownMenuItem
                onClick={() => onToggleStatus(rowData.id, rowData.status)}
                className={
                  isActive
                    ? "text-destructive focus:text-destructive"
                    : "text-emerald-600 focus:text-emerald-600"
                }
              >
                {isActive ? (
                  <>
                    <Lock className="mr-2 h-4 w-4" />
                    <span>Khóa tài khoản</span>
                  </>
                ) : (
                  <>
                    <Unlock className="mr-2 h-4 w-4" />
                    <span>Mở tài khoản</span>
                  </>
                )}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      },
    }),
  ]);
