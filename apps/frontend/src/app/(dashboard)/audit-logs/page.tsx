"use client";

import React, { useCallback, useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import {
  Badge,
  DataTable,
  FilterBar,
  type ColumnDef,
  type FilterDefinition,
} from "@/components/ui";
import { useToast } from "@/components/providers/toast-provider";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { PaginatedResult } from "@/types";
import { useLanguage } from "@/components/providers/language-provider";

interface AuditLogRow {
  id: string;
  action: string;
  entity: string;
  entityId: string | null;
  details: Record<string, unknown> | null;
  createdAt: string;
  user: { id: string; name: string; email: string } | null;
}

export default function AuditLogsPage() {
  const { language, t } = useLanguage();
  const { toast } = useToast();
  const [logs, setLogs] = useState<AuditLogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [entityFilter, setEntityFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: String(pageSize),
      });
      if (entityFilter) params.set("entity", entityFilter);

      const json = await apiFetch<PaginatedResult<AuditLogRow>>(
        `/audit-logs?${params.toString()}`
      );

      setLogs(json.data ?? []);
      setTotalPages(json.meta.totalPages);
      setTotalItems(json.meta.total);
    } catch (err) {
      toast({
        type: "error",
        title: t("Gagal memuat audit log"),
        description: err instanceof Error ? t(err.message) : undefined,
      });
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, entityFilter, t, toast]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const columns: ColumnDef<AuditLogRow>[] = [
    {
      key: "createdAt",
      header: t("Waktu"),
      width: 160,
      render: (row) => (
        <span className="text-xs text-slate-500 whitespace-nowrap">
          {formatDate(row.createdAt, language)}
        </span>
      ),
    },
    {
      key: "user",
      header: t("Aktor"),
      width: 220,
      render: (row) => (
        <div>
          <p className="font-medium text-slate-900 dark:text-slate-100">
            {t(row.user?.name ?? "Sistem")}
          </p>
          <p className="text-xs text-slate-500">{row.user?.email ?? "-"}</p>
        </div>
      ),
    },
    {
      key: "action",
      header: t("Aksi"),
      width: 170,
      render: (row) => <Badge variant="primary">{row.action}</Badge>,
    },
    {
      key: "entity",
      header: t("Entitas"),
      width: 140,
      render: (row) => <Badge variant="outline">{row.entity}</Badge>,
    },
    {
      key: "details",
      header: t("Detail"),
      width: 320,
      minWidth: 200,
      render: (row) => (
        <code className="block max-w-md truncate rounded bg-slate-100 dark:bg-slate-800 px-2 py-1 text-[11px] text-slate-600 dark:text-slate-300">
          {row.details ? JSON.stringify(row.details) : "-"}
        </code>
      ),
    },
  ];

  const filters: FilterDefinition[] = [
    {
      key: "entity",
      label: "Filter Entitas",
      type: "select",
      placeholder: "Semua Entitas",
      options: ["User", "Role", "DataItem", "AppSetting", "System"].map(
        (entity) => ({ value: entity, label: entity })
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("Audit Log Sistem")}
        description={t("Rekam jejak seluruh aktivitas autentikasi, perubahan pengguna, role, data, dan konfigurasi.")}
      />

      <DataTable
        data={logs}
        columns={columns}
        toolbarContent={
          <FilterBar
            filters={filters}
            values={{ entity: entityFilter }}
            onChange={(_, value) => {
              setEntityFilter(value);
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
        pageSizeOptions={[10, 15, 25, 50]}
        onPageSizeChange={(nextPageSize) => {
          setPageSize(nextPageSize);
          setPage(1);
        }}
      />
    </div>
  );
}
