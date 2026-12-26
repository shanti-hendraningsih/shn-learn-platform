"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download, FileSpreadsheet, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import {
  Badge,
  Button,
  ConfirmDialog,
  DataTable,
  FilterBar,
  Input,
  Modal,
  PermissionGate,
  Select,
  Textarea,
  type ColumnDef,
  type FilterDefinition,
} from "@/components/ui";
import { useAuth } from "@/components/providers/auth-provider";
import { useToast } from "@/components/providers/toast-provider";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { ItemPriorityType, ItemStatusType, PaginatedResult } from "@/types";
import { useLanguage } from "@/components/providers/language-provider";

interface DataItemRow {
  id: string;
  code: string;
  name: string;
  category: string;
  status: ItemStatusType;
  priority: ItemPriorityType;
  amount: number;
  description: string | null;
  createdAt: string;
  createdBy: { id: string; name: string; email: string } | null;
}

interface ItemsResponse extends PaginatedResult<DataItemRow> {
  categories: string[];
}

const statusVariant: Record<ItemStatusType, "success" | "warning" | "default"> = {
  ACTIVE: "success",
  DRAFT: "warning",
  ARCHIVED: "default",
};

const priorityDotColor: Record<ItemPriorityType, string> = {
  LOW: "bg-slate-400",
  MEDIUM: "bg-sky-500",
  HIGH: "bg-amber-500",
  CRITICAL: "bg-rose-500",
};

const emptyForm = {
  code: "",
  name: "",
  category: "Operations",
  status: "ACTIVE" as ItemStatusType,
  priority: "MEDIUM" as ItemPriorityType,
  amount: "0",
  description: "",
};

export default function DataManagementPage() {
  const { settings, can } = useAuth();
  const { language, t } = useLanguage();
  const { toast } = useToast();

  const [items, setItems] = useState<DataItemRow[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(settings.items_per_page || 10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<DataItemRow | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<DataItemRow | null>(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [importOpen, setImportOpen] = useState(false);
  const [importRows, setImportRows] = useState<
    Array<{
      code: string;
      name: string;
      category: string;
      status: ItemStatusType;
      priority: ItemPriorityType;
      amount: number;
      description: string;
    }>
  >([]);
  const [importFileName, setImportFileName] = useState("");
  const [importing, setImporting] = useState(false);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: String(pageSize),
        sortBy,
        sortDir,
      });
      if (search) params.set("search", search);
      if (categoryFilter) params.set("category", categoryFilter);
      if (statusFilter) params.set("status", statusFilter);

      const json = await apiFetch<ItemsResponse>(`/items?${params.toString()}`);

      setItems(json.data);
      setCategories(json.categories ?? []);
      setTotalPages(json.meta.totalPages);
      setTotalItems(json.meta.total);
    } catch (err) {
      toast({
        type: "error",
        title: t("Gagal memuat data"),
        description: err instanceof Error ? t(err.message) : undefined,
      });
    } finally {
      setLoading(false);
    }
  }, [
    page,
    pageSize,
    sortBy,
    sortDir,
    search,
    categoryFilter,
    statusFilter,
    t,
    toast,
  ]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const handleSort = (key: string) => {
    if (sortBy === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(key);
      setSortDir("asc");
    }
    setPage(1);
  };

  const openCreateModal = () => {
    setEditingItem(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (row: DataItemRow) => {
    setEditingItem(row);
    setForm({
      code: row.code,
      name: row.name,
      category: row.category,
      status: row.status,
      priority: row.priority,
      amount: String(row.amount),
      description: row.description ?? "",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingItem ? `/items/${editingItem.id}` : "/items";
      const method = editingItem ? "PATCH" : "POST";

      await apiFetch(url, {
        method,
        body: {
          ...form,
          amount: Number(form.amount) || 0,
        },
      });

      toast({
        type: "success",
        title: t(editingItem ? "Data diperbarui" : "Data ditambahkan"),
      });
      setModalOpen(false);
      fetchItems();
    } catch (err) {
      toast({
        type: "error",
        title: t("Gagal menyimpan"),
        description: err instanceof Error ? t(err.message) : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSingle = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/items/${deleteTarget.id}`, {
        method: "DELETE",
      });
      toast({ type: "success", title: t("Data dihapus") });
      setDeleteTarget(null);
      fetchItems();
    } catch (err) {
      toast({
        type: "error",
        title: t("Gagal menghapus"),
        description: err instanceof Error ? t(err.message) : undefined,
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleBulkDelete = async () => {
    setDeleting(true);
    try {
      const json = await apiFetch<{ message: string }>("/items", {
        method: "DELETE",
        body: { ids: selectedIds },
      });
      toast({ type: "success", title: t(json.message) });
      setSelectedIds([]);
      setBulkDeleteOpen(false);
      fetchItems();
    } catch (err) {
      toast({
        type: "error",
        title: t("Gagal menghapus massal"),
        description: err instanceof Error ? t(err.message) : undefined,
      });
    } finally {
      setDeleting(false);
    }
  };

  const exportCsv = () => {
    const header = [
      t("Kode"),
      t("Nama Item"),
      t("Kategori"),
      t("Status"),
      t("Prioritas"),
      t("Nilai"),
      t("Dibuat"),
    ];
    const rows = items.map((item) => [
      item.code,
      `"${item.name.replace(/"/g, '""')}"`,
      item.category,
      item.status,
      item.priority,
      item.amount,
      item.createdAt,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `data-master-page-${page}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const columns: ColumnDef<DataItemRow>[] = [
    {
      key: "code",
      header: t("Kode"),
      sortable: true,
      width: 130,
      render: (row) => (
        <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
          {row.code}
        </span>
      ),
    },
    {
      key: "name",
      header: t("Nama Item"),
      sortable: true,
      width: 240,
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900 dark:text-slate-100">
            {row.name}
          </p>
          {row.description && (
            <p className="line-clamp-1 text-xs text-slate-500">
              {row.description}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "category",
      header: t("Kategori"),
      sortable: true,
      width: 150,
      render: (row) => <Badge variant="outline">{row.category}</Badge>,
    },
    {
      key: "status",
      header: t("Status"),
      sortable: true,
      width: 130,
      render: (row) => (
        <Badge variant={statusVariant[row.status]}>{t(row.status)}</Badge>
      ),
    },
    {
      key: "priority",
      header: t("Prioritas"),
      sortable: true,
      width: 130,
      render: (row) => (
        <span className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${priorityDotColor[row.priority]}`}
          />
          {t(row.priority)}
        </span>
      ),
    },
    {
      key: "amount",
      header: t("Nilai"),
      sortable: true,
      width: 170,
      render: (row) => (
        <span className="font-medium">{formatCurrency(row.amount, "IDR", language)}</span>
      ),
    },
    {
      key: "createdAt",
      header: t("Dibuat"),
      sortable: true,
      width: 160,
      render: (row) => (
        <span className="text-xs text-slate-500">
          {formatDate(row.createdAt, language)}
        </span>
      ),
    },
    {
      key: "actions",
      header: t("Aksi"),
      sticky: "right",
      className: "text-right",
      width: 120,
      minWidth: 112,
      render: (row) => (
        <div className="flex justify-end gap-1">
          <PermissionGate permission="data.update">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => openEditModal(row)}
              title={t("Edit")}
            >
              <Pencil className="h-4 w-4" />
            </Button>
          </PermissionGate>
          <PermissionGate permission="data.delete">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDeleteTarget(row)}
              title={t("Hapus")}
              className="text-rose-500 hover:text-rose-600"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </PermissionGate>
        </div>
      ),
    },
  ];

  const filters: FilterDefinition[] = [
    {
      key: "search",
      type: "text",
      label: "Pencarian",
      placeholder: "Cari kode, nama, atau kategori...",
    },
    {
      key: "category",
      type: "select",
      label: "Kategori",
      placeholder: "Semua Kategori",
      options: categories.map((category) => ({
        value: category,
        label: category,
      })),
    },
    {
      key: "status",
      type: "select",
      label: "Status",
      placeholder: "Semua Status",
      options: ["ACTIVE", "DRAFT", "ARCHIVED"].map((status) => ({
        value: status,
        label: status,
      })),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("Manajemen Data")}
        description={t("Contoh modul CRUD lengkap dengan pencarian, filter, pengurutan, ekspor CSV, dan hapus massal.")}
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={exportCsv}
              disabled={items.length === 0}
            >
              <Download className="h-4 w-4" />
              {t("Ekspor CSV")}
            </Button>
            {selectedIds.length > 0 && can("data.delete") && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => setBulkDeleteOpen(true)}
              >
                <Trash2 className="h-4 w-4" />
                {t("Hapus ({count})", { count: selectedIds.length })}
              </Button>
            )}
            <PermissionGate permission="data.create">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setImportRows([]);
                  setImportFileName("");
                  setImportOpen(true);
                }}
              >
                <Upload className="h-4 w-4" />
                {t("Impor CSV")}
              </Button>
            </PermissionGate>
            <PermissionGate permission="data.create">
              <Button size="sm" onClick={openCreateModal}>
                <Plus className="h-4 w-4" />
                {t("Tambah Data")}
              </Button>
            </PermissionGate>
          </>
        }
      />

      <DataTable
        data={items}
        columns={columns}
        toolbarContent={
          <FilterBar
            filters={filters}
            values={{
              search,
              category: categoryFilter,
              status: statusFilter,
            }}
            onChange={(key, value) => {
              if (key === "search") setSearch(value);
              if (key === "category") setCategoryFilter(value);
              if (key === "status") setStatusFilter(value);
              setPage(1);
            }}
            onReset={() => {
              setSearch("");
              setCategoryFilter("");
              setStatusFilter("");
              setPage(1);
            }}
          />
        }
        loading={loading}
        page={page}
        totalPages={totalPages}
        totalItems={totalItems}
        onPageChange={setPage}
        pageSize={pageSize}
        pageSizeOptions={[10, 25, 50, 100]}
        onPageSizeChange={(nextPageSize) => {
          setPageSize(nextPageSize);
          setPage(1);
        }}
        sortBy={sortBy}
        sortDir={sortDir}
        onSort={handleSort}
        selectable={can("data.delete")}
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t(editingItem ? "Edit Data Item" : "Tambah Data Baru")}
        description={t("Lengkapi detail entri data di bawah ini.")}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label={t("Kode Unik")}
              placeholder="ITEM-007"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              required
            />
            <Input
              label={t("Kategori")}
              placeholder={t("Infrastructure / Software")}
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              required
            />
          </div>
          <Input
            label={t("Nama Item")}
            placeholder={t("Nama proyek atau aset...")}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <div className="grid gap-4 sm:grid-cols-3">
            <Select
              label={t("Status")}
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value as ItemStatusType })
              }
              options={[
                { value: "ACTIVE", label: t("ACTIVE") },
                { value: "DRAFT", label: t("DRAFT") },
                { value: "ARCHIVED", label: t("ARCHIVED") },
              ]}
            />
            <Select
              label={t("Prioritas")}
              value={form.priority}
              onChange={(e) =>
                setForm({
                  ...form,
                  priority: e.target.value as ItemPriorityType,
                })
              }
              options={[
                { value: "LOW", label: t("LOW") },
                { value: "MEDIUM", label: t("MEDIUM") },
                { value: "HIGH", label: t("HIGH") },
                { value: "CRITICAL", label: t("CRITICAL") },
              ]}
            />
            <Input
              label={t("Nilai (IDR)")}
              type="number"
              min={0}
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />
          </div>
          <Textarea
            label={t("Deskripsi")}
            placeholder={t("Catatan tambahan...")}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              {t("Batal")}
            </Button>
            <Button type="submit" loading={saving}>
              {t(editingItem ? "Simpan Perubahan" : "Buat Data")}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteSingle}
        loading={deleting}
        title={t("Hapus Data Item")}
        description={t('Yakin ingin menghapus "{name}" ({code})? Tindakan ini tidak dapat dibatalkan.', {
          name: deleteTarget?.name ?? "",
          code: deleteTarget?.code ?? "",
        })}
      />

      <ConfirmDialog
        open={bulkDeleteOpen}
        onClose={() => setBulkDeleteOpen(false)}
        onConfirm={handleBulkDelete}
        loading={deleting}
        title={t("Hapus Data Terpilih")}
        description={t("Yakin ingin menghapus {count} entri yang dipilih?", {
          count: selectedIds.length,
        })}
      />

      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title={t("Impor Data dari CSV")}
        description={t("Unduh template CSV terlebih dahulu, isi data sesuai format, lalu unggah kembali.")}
        size="md"
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/50">
            <div className="flex items-center justify-between gap-3">
              <div className="text-xs text-slate-600 dark:text-slate-300">
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  1. {t("Unduh Template CSV")}
                </p>
                <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                  Kolom: code, name, category, status, priority, amount, description
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  const template = [
                    "code,name,category,status,priority,amount,description",
                    "ITM-101,Contoh Item Operasional,Operations,ACTIVE,MEDIUM,150000,Deskripsi opsional",
                    "ITM-102,Contoh Item Infrastruktur,Infrastructure,DRAFT,HIGH,500000,Catatan tambahan",
                  ].join("\n");
                  const blob = new Blob([template], { type: "text/csv;charset=utf-8;" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = "template-import-data.csv";
                  a.click();
                  URL.revokeObjectURL(url);
                }}
              >
                <FileSpreadsheet className="h-4 w-4" />
                {t("Template CSV")}
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              2. {t("Pilih File CSV")}
            </label>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setImportFileName(file.name);
                const text = await file.text();
                const lines = text
                  .split(/\r?\n/)
                  .map((l) => l.trim())
                  .filter(Boolean);
                if (lines.length < 2) {
                  setImportRows([]);
                  toast({
                    type: "info",
                    title: t("File CSV kosong atau tidak memiliki baris data."),
                  });
                  return;
                }
                const parseCsvLine = (line: string) => {
                  const result: string[] = [];
                  let current = "";
                  let inQuotes = false;
                  for (let i = 0; i < line.length; i++) {
                    const ch = line[i];
                    if (ch === '"') {
                      if (inQuotes && line[i + 1] === '"') {
                        current += '"';
                        i++;
                      } else {
                        inQuotes = !inQuotes;
                      }
                    } else if (ch === "," && !inQuotes) {
                      result.push(current.trim());
                      current = "";
                    } else {
                      current += ch;
                    }
                  }
                  result.push(current.trim());
                  return result;
                };

                const parsed = lines.slice(1).map((line) => {
                  const cols = parseCsvLine(line);
                  const statusVal = (cols[3] || "ACTIVE").toUpperCase();
                  const priorityVal = (cols[4] || "MEDIUM").toUpperCase();
                  return {
                    code: cols[0] || "",
                    name: cols[1] || "",
                    category: cols[2] || "Operations",
                    status: (["DRAFT", "ACTIVE", "ARCHIVED"].includes(statusVal)
                      ? statusVal
                      : "ACTIVE") as ItemStatusType,
                    priority: (["LOW", "MEDIUM", "HIGH", "CRITICAL"].includes(priorityVal)
                      ? priorityVal
                      : "MEDIUM") as ItemPriorityType,
                    amount: Number(cols[5]) || 0,
                    description: cols[6] || "",
                  };
                });
                setImportRows(parsed);
              }}
              className="block w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-indigo-700 hover:file:bg-indigo-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:file:bg-indigo-950/60 dark:file:text-indigo-300"
            />
            {importFileName && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {importFileName} — <span className="font-semibold text-indigo-600 dark:text-indigo-400">{importRows.length}</span> baris siap diimpor.
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setImportOpen(false)}>
              {t("Batal")}
            </Button>
            <Button
              loading={importing}
              disabled={importRows.length === 0}
              onClick={async () => {
                setImporting(true);
                try {
                  const res = await apiFetch<{
                    imported: number;
                    skipped: Array<{ row: number; code?: string; reason: string }>;
                    message: string;
                  }>("/items/import", {
                    method: "POST",
                    body: { items: importRows },
                  });
                  toast({
                    type: res.imported > 0 ? "success" : "info",
                    title: res.message,
                    description:
                      res.skipped.length > 0
                        ? `${res.skipped.length} baris dilewati (duplikat / tidak valid).`
                        : undefined,
                  });
                  setImportOpen(false);
                  fetchItems();
                } catch (err) {
                  toast({
                    type: "error",
                    title: t("Gagal mengimpor CSV"),
                    description: err instanceof Error ? t(err.message) : undefined,
                  });
                } finally {
                  setImporting(false);
                }
              }}
            >
              <Upload className="h-4 w-4" />
              {t("Impor Sekarang")} ({importRows.length})
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
