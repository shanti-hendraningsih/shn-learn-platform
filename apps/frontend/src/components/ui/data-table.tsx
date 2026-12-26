"use client";

import React, { useId, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Eye,
  EyeOff,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Modal } from "@/components/ui/modal";
import { useLanguage } from "@/components/providers/language-provider";

export interface ColumnDef<T> {
  key: string;
  header: string;
  sortable?: boolean;
  sticky?: "right";
  className?: string;
  width?: number;
  minWidth?: number;
  maxWidth?: number;
  render: (row: T) => React.ReactNode;
}

interface DataTableProps<T extends { id: string }> {
  data: T[];
  columns: ColumnDef<T>[];
  toolbarContent?: React.ReactNode;
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  page?: number;
  totalPages?: number;
  totalItems?: number;
  onPageChange?: (page: number) => void;
  pageSize?: number;
  pageSizeOptions?: number[];
  onPageSizeChange?: (pageSize: number) => void;
  sortBy?: string;
  sortDir?: "asc" | "desc";
  onSort?: (key: string) => void;
  selectable?: boolean;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
}

export function DataTable<T extends { id: string }>({
  data,
  columns,
  toolbarContent,
  loading = false,
  emptyTitle = "Tidak ada data",
  emptyDescription = "Belum ada entri yang cocok dengan filter Anda.",
  page = 1,
  totalPages = 1,
  totalItems,
  onPageChange,
  pageSize,
  pageSizeOptions = [10, 25, 50, 100],
  onPageSizeChange,
  sortBy,
  sortDir,
  onSort,
  selectable = false,
  selectedIds = [],
  onSelectionChange,
}: DataTableProps<T>) {
  const { t } = useLanguage();
  const pickerId = useId();
  const [hiddenColumns, setHiddenColumns] = useState<Set<string>>(new Set());
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>({});
  const [columnOrder, setColumnOrder] = useState<string[]>(() =>
    columns.map((column) => column.key)
  );
  const [columnPickerOpen, setColumnPickerOpen] = useState(false);
  const resizeRef = useRef<{
    key: string;
    startX: number;
    startWidth: number;
    minWidth: number;
    maxWidth: number;
    pointerId: number;
  } | null>(null);
  const orderedColumns = [
    ...columnOrder.flatMap((key) => {
      const column = columns.find((item) => item.key === key);
      return column ? [column] : [];
    }),
    ...columns.filter((column) => !columnOrder.includes(column.key)),
  ].sort((a, b) => Number(a.sticky === "right") - Number(b.sticky === "right"));
  const visibleColumns = orderedColumns.filter(
    (column) => !hiddenColumns.has(column.key)
  );
  const hiddenTableColumns = orderedColumns.filter((column) =>
    hiddenColumns.has(column.key)
  );
  const selectionWidth = selectable ? 48 : 0;
  const tableWidth =
    selectionWidth +
    visibleColumns.reduce(
      (width, column) =>
        width + (columnWidths[column.key] ?? column.width ?? 180),
      0
    );
  const allSelected =
    data.length > 0 && data.every((row) => selectedIds.includes(row.id));
  const availablePageSizes = Array.from(
    new Set([
      ...pageSizeOptions.filter((size) => Number.isInteger(size) && size > 0),
      ...(pageSize && Number.isInteger(pageSize) && pageSize > 0 ? [pageSize] : []),
    ])
  ).sort((a, b) => a - b);
  const hasPagination = Boolean(onPageChange && totalPages > 1);
  const showFooter =
    !loading &&
    data.length > 0 &&
    (hasPagination || (onPageSizeChange && typeof pageSize === "number"));

  const toggleAll = () => {
    if (!onSelectionChange) return;
    if (allSelected) {
      onSelectionChange(selectedIds.filter((id) => !data.some((r) => r.id === id)));
    } else {
      const next = new Set([...selectedIds, ...data.map((r) => r.id)]);
      onSelectionChange(Array.from(next));
    }
  };

  const toggleRow = (id: string) => {
    if (!onSelectionChange) return;
    if (selectedIds.includes(id)) {
      onSelectionChange(selectedIds.filter((item) => item !== id));
    } else {
      onSelectionChange([...selectedIds, id]);
    }
  };

  const toggleColumn = (key: string) => {
    setHiddenColumns((current) => {
      const next = new Set(current);
      if (next.has(key)) {
        next.delete(key);
      } else if (
        orderedColumns.filter((column) => !next.has(column.key)).length > 1
      ) {
        next.add(key);
      }
      return next;
    });
  };

  const moveColumn = (key: string, direction: -1 | 1) => {
    setColumnOrder((current) => {
      const currentOrder = [
        ...current.filter((columnKey) =>
          orderedColumns.some((column) => column.key === columnKey)
        ),
        ...orderedColumns
          .filter((column) => !current.includes(column.key))
          .map((column) => column.key),
      ];
      const visibleOrder = currentOrder.filter(
        (columnKey) => !hiddenColumns.has(columnKey)
      );
      const pinnedOrder = visibleOrder.filter(
        (columnKey) =>
          columns.find((column) => column.key === columnKey)?.sticky === "right"
      );
      const movableOrder = visibleOrder.filter(
        (columnKey) =>
          columns.find((column) => column.key === columnKey)?.sticky !== "right"
      );
      const hiddenOrder = currentOrder.filter((columnKey) =>
        hiddenColumns.has(columnKey)
      );
      const index = movableOrder.indexOf(key);
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= movableOrder.length) {
        return currentOrder;
      }
      [movableOrder[index], movableOrder[targetIndex]] = [
        movableOrder[targetIndex],
        movableOrder[index],
      ];
      return [...movableOrder, ...pinnedOrder, ...hiddenOrder];
    });
  };

  const getColumnWidth = (column: ColumnDef<T>) =>
    columnWidths[column.key] ?? column.width ?? 180;

  const startResize = (
    event: React.PointerEvent<HTMLDivElement>,
    column: ColumnDef<T>
  ) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    resizeRef.current = {
      key: column.key,
      startX: event.clientX,
      startWidth: getColumnWidth(column),
      minWidth: column.minWidth ?? 96,
      maxWidth: column.maxWidth ?? 800,
      pointerId: event.pointerId,
    };
  };

  const moveResize = (event: React.PointerEvent<HTMLDivElement>) => {
    const resize = resizeRef.current;
    if (!resize || resize.pointerId !== event.pointerId) return;

    setColumnWidths((current) => ({
      ...current,
      [resize.key]: Math.min(
        resize.maxWidth,
        Math.max(
          resize.minWidth,
          resize.startWidth + event.clientX - resize.startX
        )
      ),
    }));
  };

  const stopResize = (event: React.PointerEvent<HTMLDivElement>) => {
    if (resizeRef.current?.pointerId !== event.pointerId) return;
    resizeRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const resizeWithKeyboard = (
    event: React.KeyboardEvent<HTMLDivElement>,
    column: ColumnDef<T>
  ) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const currentWidth = getColumnWidth(column);
    const delta = event.key === "ArrowRight" ? 16 : -16;
    setColumnWidths((current) => ({
      ...current,
      [column.key]: Math.min(
        column.maxWidth ?? 800,
        Math.max(column.minWidth ?? 96, currentWidth + delta)
      ),
    }));
  };

  return (
    <div className="space-y-3">
      <div
        className={cn(
          "flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center",
          !toolbarContent && "sm:justify-end"
        )}
      >
        {toolbarContent && (
          <div className="min-w-0 flex-1">{toolbarContent}</div>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="shrink-0 self-start sm:self-auto"
          onClick={() => setColumnPickerOpen(true)}
        >
          <Columns3 className="h-4 w-4" />
          {t("Pilih Kolom")}
        </Button>
      </div>

      <Modal
        open={columnPickerOpen}
        onClose={() => setColumnPickerOpen(false)}
        title={t("Atur Kolom Tabel")}
        description={t("Pilih kolom yang ditampilkan dan atur urutannya.")}
        size="lg"
      >
        <div className="grid gap-5 md:grid-cols-2">
          <section aria-labelledby={`${pickerId}-shown-columns-heading`}>
            <div className="mb-2 flex items-center justify-between">
              <h3
                id={`${pickerId}-shown-columns-heading`}
                className="text-sm font-semibold text-slate-800 dark:text-slate-100"
              >
                {t("Ditampilkan")}
              </h3>
              <span className="text-xs text-slate-500">
                {visibleColumns.length}
              </span>
            </div>
            <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
              {visibleColumns.length === 0 ? (
                <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500 dark:bg-slate-800">
                  {t("Tidak ada kolom yang ditampilkan.")}
                </p>
              ) : (
                visibleColumns.map((column, index) => (
                  <div
                    key={column.key}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 dark:border-slate-700"
                  >
                    <span className="min-w-0 flex-1 truncate text-sm font-medium text-slate-700 dark:text-slate-200">
                      {column.header}
                    </span>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        aria-label={t("Naikkan kolom {column}", {
                          column: column.header,
                        })}
                        title={t("Naikkan")}
                        disabled={column.sticky === "right" || index === 0}
                        onClick={() => moveColumn(column.key, -1)}
                        className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-800"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={t("Turunkan kolom {column}", {
                          column: column.header,
                        })}
                        title={t("Turunkan")}
                        disabled={
                          column.sticky === "right" ||
                          index === visibleColumns.length - 1
                        }
                        onClick={() => moveColumn(column.key, 1)}
                        className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-800"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={t("Sembunyikan kolom {column}", {
                          column: column.header,
                        })}
                        title={t("Sembunyikan")}
                        disabled={visibleColumns.length <= 1}
                        onClick={() => toggleColumn(column.key)}
                        className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30 dark:text-slate-400 dark:hover:bg-slate-800"
                      >
                        <EyeOff className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          <section aria-labelledby={`${pickerId}-hidden-columns-heading`}>
            <div className="mb-2 flex items-center justify-between">
              <h3
                id={`${pickerId}-hidden-columns-heading`}
                className="text-sm font-semibold text-slate-800 dark:text-slate-100"
              >
                {t("Disembunyikan")}
              </h3>
              <span className="text-xs text-slate-500">
                {hiddenTableColumns.length}
              </span>
            </div>
            <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
              {hiddenTableColumns.length === 0 ? (
                <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500 dark:bg-slate-800">
                  {t("Tidak ada kolom tersembunyi.")}
                </p>
              ) : (
                hiddenTableColumns.map((column) => (
                  <div
                    key={column.key}
                    className="flex items-center gap-2 rounded-xl border border-dashed border-slate-200 px-3 py-2 dark:border-slate-700"
                  >
                    <span className="min-w-0 flex-1 truncate text-sm text-slate-500 dark:text-slate-400">
                      {column.header}
                    </span>
                    <button
                      type="button"
                      aria-label={t("Tampilkan kolom {column}", {
                        column: column.header,
                      })}
                      title={t("Tampilkan")}
                      onClick={() => toggleColumn(column.key)}
                      className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
        <div className="mt-4 flex justify-end border-t border-slate-100 pt-4 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setColumnPickerOpen(false)}
          >
            {t("Tutup")}
          </Button>
        </div>
      </Modal>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
        {loading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 5 }).map((_, idx) => (
              <Skeleton key={idx} className="h-12 w-full" />
            ))}
          </div>
        ) : data.length === 0 ? (
          <EmptyState title={t(emptyTitle)} description={t(emptyDescription)} />
        ) : (
          <div className="overflow-x-auto">
            <table
              className="table-fixed text-left text-sm"
              style={{ width: tableWidth, minWidth: "100%" }}
            >
              <colgroup>
                {selectable && <col style={{ width: selectionWidth }} />}
                {visibleColumns.map((column) => (
                  <col
                    key={column.key}
                    style={{ width: getColumnWidth(column) }}
                  />
                ))}
              </colgroup>
            <thead className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                {selectable && (
                  <th className="w-10 px-4 py-3.5">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleAll}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                    />
                  </th>
                )}
                {visibleColumns.map((column) => (
                  <th
                    key={column.key}
                    className={cn(
                      "relative px-4 py-3.5",
                      column.sticky === "right" &&
                        "sticky right-0 z-20 border-l border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-950",
                      column.className
                    )}
                    style={{ width: getColumnWidth(column) }}
                  >
                    {column.sortable && onSort ? (
                      <button
                        type="button"
                        onClick={() => onSort(column.key)}
                        className="group inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
                      >
                        {column.header}
                        {sortBy === column.key ? (
                          sortDir === "asc" ? (
                            <ArrowUp className="h-3.5 w-3.5 text-indigo-500" />
                          ) : (
                            <ArrowDown className="h-3.5 w-3.5 text-indigo-500" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-40 group-focus-visible:opacity-60" />
                        )}
                      </button>
                    ) : (
                      column.header
                    )}
                    <div
                      role="separator"
                      aria-label={t("Ubah lebar kolom {column}", {
                        column: column.header,
                      })}
                      aria-orientation="vertical"
                      aria-valuenow={getColumnWidth(column)}
                      aria-valuemin={column.minWidth ?? 96}
                      aria-valuemax={column.maxWidth ?? 800}
                      tabIndex={0}
                      onPointerDown={(event) => startResize(event, column)}
                      onPointerMove={moveResize}
                      onPointerUp={stopResize}
                      onPointerCancel={stopResize}
                      onKeyDown={(event) => resizeWithKeyboard(event, column)}
                      className="absolute right-0 top-0 z-10 flex h-full w-2 touch-none cursor-col-resize items-center justify-center outline-none after:h-5 after:w-px after:bg-slate-300 after:opacity-0 hover:after:opacity-100 focus-visible:after:opacity-100 dark:after:bg-slate-600"
                    />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {data.map((row) => {
                const checked = selectedIds.includes(row.id);
                return (
                  <tr
                    key={row.id}
                    className={cn(
                      "group transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40",
                      checked && "bg-indigo-50/50 dark:bg-indigo-950/20"
                    )}
                  >
                    {selectable && (
                      <td className="px-4 py-3.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleRow(row.id)}
                          className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                        />
                      </td>
                    )}
                    {visibleColumns.map((column) => (
                      <td
                        key={column.key}
                        className={cn(
                          "overflow-hidden px-4 py-3.5 text-slate-700 dark:text-slate-300",
                          column.sticky === "right" &&
                            (checked
                              ? "sticky right-0 z-10 border-l border-slate-200 bg-indigo-50/50 dark:border-slate-700 dark:bg-indigo-950/20"
                              : "sticky right-0 z-10 border-l border-slate-200 bg-white group-hover:bg-slate-50/80 dark:border-slate-700 dark:bg-slate-900 dark:group-hover:bg-slate-800/40"),
                          column.className
                        )}
                      >
                        {column.render(row)}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
            </table>
          </div>
        )}

        {showFooter && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400 sm:flex-row">
            {onPageSizeChange && typeof pageSize === "number" && (
              <label className="flex items-center gap-2">
                <span>{t("Baris per halaman")}</span>
                <select
                  aria-label={t("Baris per halaman")}
                  value={pageSize}
                  onChange={(event) => {
                    const nextPageSize = Number(event.target.value);
                    if (Number.isInteger(nextPageSize) && nextPageSize > 0) {
                      onPageSizeChange(nextPageSize);
                    }
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 outline-none focus:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                >
                  {availablePageSizes.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {hasPagination && onPageChange && (
              <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                <div>
                  {t("Halaman {page} dari {totalPages}", { page, totalPages })}
                  {typeof totalItems === "number" &&
                    ` (${t("{count} total entri", { count: totalItems })})`}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => onPageChange(page - 1)}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    {t("Sebelumnya")}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages}
                    onClick={() => onPageChange(page + 1)}
                  >
                    {t("Berikutnya")}
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
