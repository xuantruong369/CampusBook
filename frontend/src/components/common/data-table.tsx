"use client";

import { useState } from "react";
import {
  useTable,
  type ColumnDef,
  type PaginationState,
  type RowData,
  type Updater,
  type ColumnFiltersState,
} from "@tanstack/react-table";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { features, type DataTableFeatures } from "@/types/data-table-features";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

interface DataTableProps<TData extends RowData> {
  columns: ColumnDef<DataTableFeatures, TData>[];
  data: TData[];

  isLoading?: boolean;
  emptyMessage?: string;

  paginationMode?: "client" | "server";
  totalRows?: number;
  onPageChange?: (page: number, limit: number) => void;

  searchKey?: string;
  searchPlaceholder?: string;

  onRefresh?: () => void;
}

export function DataTable<TData extends RowData>({
  columns,
  data,
  paginationMode = "client",
  totalRows,
  isLoading = false,
  emptyMessage = "Không có dữ liệu.",
  onPageChange,
  onRefresh,
  searchKey,
  searchPlaceholder = "Tìm kiếm...",
}: DataTableProps<TData>) {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });

  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  const handlePaginationChange = (updater: Updater<PaginationState>) => {
    const nextPagination =
      typeof updater === "function" ? updater(pagination) : updater;

    setPagination(nextPagination);

    if (paginationMode === "server") {
      onPageChange?.(nextPagination.pageIndex + 1, nextPagination.pageSize);
    }
  };

  const table = useTable(
    {
      features,
      data,
      columns,
      onColumnFiltersChange: setColumnFilters,
      state: {
        pagination,
        columnFilters,
      },
      onPaginationChange: handlePaginationChange,
      manualPagination: paginationMode === "server",
      rowCount: paginationMode === "server" ? totalRows : undefined,
      meta: {
        onRefresh: () => {
          if (onRefresh) {
            onRefresh();
          } else if (typeof window !== "undefined") {
            window.location.reload();
          }
        },
      },
    },
    (state) => state,
  );

  const { pageIndex } = table.state.pagination;
  const totalPages = Math.max(table.getPageCount(), 1);
  const rows = table.getRowModel().rows;

  return (
    <div className="flex flex-col p-3 border rounded-md">
      <div>
        {/* {searchKey && (
          <div className="flex items-center py-4">
            <Input
              placeholder={searchPlaceholder}
              value={
                (table.getColumn(searchKey)?.getFilterValue() as string) ?? ""
              }
              onChange={(event) =>
                table.getColumn(searchKey)?.setFilterValue(event.target.value)
              }
              className="max-w-sm"
            />
          </div>
        )} */}
        {searchKey && (
          <div className="flex items-center py-4">
            <div className="relative w-full max-w-sm">
              <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />

              <Input
                placeholder={searchPlaceholder}
                value={
                  (table.getColumn(searchKey)?.getFilterValue() as string) ?? ""
                }
                onChange={(event) =>
                  table.getColumn(searchKey)?.setFilterValue(event.target.value)
                }
                className="pl-9"
              />
            </div>
          </div>
        )}
      </div>
      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : (
                      <table.FlexRender header={header} />
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={Math.max(columns.length, 1)}
                  className="h-24 text-center"
                >
                  Đang tải dữ liệu...
                </TableCell>
              </TableRow>
            ) : rows.length > 0 ? (
              rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() ? "selected" : undefined}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={Math.max(columns.length, 1)}
                  className="h-24 text-center text-muted-foreground"
                >
                  {emptyMessage}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-between py-4">
        <p className="pl-4 text-sm text-muted-foreground">
          Trang {pageIndex + 1} / {totalPages}
        </p>

        <div className="flex items-center space-x-2 pr-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => table.previousPage()}
            disabled={isLoading || !table.getCanPreviousPage()}
          >
            Trước
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => table.nextPage()}
            disabled={isLoading || !table.getCanNextPage()}
          >
            Tiếp theo
          </Button>
        </div>
      </div>
    </div>
  );
}
