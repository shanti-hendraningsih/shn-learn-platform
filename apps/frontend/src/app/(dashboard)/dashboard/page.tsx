"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Database,
  Layers,
  ShieldCheck,
  Users,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import { useAuth } from "@/components/providers/auth-provider";
import { useToast } from "@/components/providers/toast-provider";
import { PageHeader } from "@/components/layout/page-header";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Skeleton,
} from "@/components/ui";
import type { DashboardStatsResponse } from "@/types";
import { useLanguage } from "@/components/providers/language-provider";

export default function DashboardPage() {
  const { user, can } = useAuth();
  const { language, t } = useLanguage();
  const { toast } = useToast();
  const [data, setData] = useState<DashboardStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiFetch<DashboardStatsResponse>("/dashboard");
      setData(res);
    } catch (err) {
      toast({
        type: "error",
        title: t("Gagal memuat dashboard"),
        description: err instanceof Error ? t(err.message) : undefined,
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const maxCatCount = Math.max(
    1,
    ...(data?.categoryGroups.map((c) => c.count) ?? [1])
  );

  const stats = [
    {
      label: t("Total Pengguna"),
      value: data?.summary.totalUsers ?? 0,
      sub: t("{count} akun aktif", { count: data?.summary.activeUsers ?? 0 }),
      icon: Users,
      href: can("users.read") ? "/users" : undefined,
      color:
        "text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 dark:text-indigo-400",
    },
    {
      label: t("Role & Akses"),
      value: data?.summary.totalRoles ?? 0,
      sub: t("{count} izin pada role Anda", { count: user.permissions.length }),
      icon: ShieldCheck,
      href: can("roles.read") ? "/roles" : undefined,
      color:
        "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400",
    },
    {
      label: t("Total Data Master"),
      value: data?.summary.totalItems ?? 0,
      sub: t("{count} berstatus aktif", { count: data?.summary.activeItems ?? 0 }),
      icon: Database,
      href: can("data.read") ? "/data" : undefined,
      color: "text-sky-600 bg-sky-50 dark:bg-sky-950/60 dark:text-sky-400",
    },
    {
      label: t("Akumulasi Nilai Data"),
      value: formatCurrency(data?.summary.totalAmount ?? 0, "IDR", language),
      sub: t("Total seluruh entri data"),
      icon: Layers,
      href: can("data.read") ? "/data" : undefined,
      color:
        "text-amber-600 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-400",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("Selamat datang, {name}", { name: user.name })}
        description={t("Ringkasan statistik sistem, distribusi data, dan aktivitas terbaru.")}
        actions={
          <>
            {can("data.read") && (
              <Link href="/data">
                <Button variant="outline" size="sm">
                  <Database className="h-4 w-4" />
                  {t("Kelola Data")}
                </Button>
              </Link>
            )}
            {can("settings.read") && (
              <Link href="/settings">
                <Button size="sm">{t("Konfigurasi Aplikasi")}</Button>
              </Link>
            )}
          </>
        }
      />

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton key={idx} className="h-36 w-full rounded-2xl" />
            ))
          : stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <Card key={stat.label} className="relative overflow-hidden">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          {stat.label}
                        </p>
                        <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                          {stat.value}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {stat.sub}
                        </p>
                      </div>
                      <div className={`rounded-xl p-2.5 ${stat.color}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                    </div>
                    {stat.href && (
                      <Link
                        href={stat.href}
                        className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
                      >
                        {t("Buka modul")}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </CardContent>
                </Card>
              );
            })}
      </div>

      {/* Breakdown & Recent Audit */}
      <div className="grid gap-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t("Distribusi Kategori Data")}</CardTitle>
            <CardDescription>
              {t("Perbandingan jumlah dan nilai item per kategori")}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading ? (
              <Skeleton className="h-44 w-full rounded-xl" />
            ) : !data || data.categoryGroups.length === 0 ? (
              <p className="text-xs text-slate-500">{t("Belum ada data master.")}</p>
            ) : (
              data.categoryGroups.map((group) => {
                const widthPct = Math.round((group.count / maxCatCount) * 100);
                return (
                  <div key={group.category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        {t(group.category)}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {group.count} {t("item")} • {formatCurrency(group.totalAmount, "IDR", language)}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-indigo-600 dark:bg-indigo-500 transition-all"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>{t("Aktivitas Terbaru")}</CardTitle>
              <CardDescription>
                {t("Jejak audit perubahan data dan autentikasi sistem")}
              </CardDescription>
            </div>
            {can("audit.read") && (
              <Link
                href="/audit-logs"
                className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
              >
                {t("Lihat semua")}
              </Link>
            )}
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-44 w-full rounded-xl" />
            ) : !data || data.recentLogs.length === 0 ? (
              <p className="text-xs text-slate-500">{t("Belum ada log aktivitas.")}</p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {data.recentLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500">
                        <Activity className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{log.action}</Badge>
                          <span className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate">
                            {t(log.entity)}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                          {t("Oleh {name}", { name: log.user?.name ?? "Sistem" })}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-[11px] text-slate-400">
                      {formatDate(log.createdAt, language)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
