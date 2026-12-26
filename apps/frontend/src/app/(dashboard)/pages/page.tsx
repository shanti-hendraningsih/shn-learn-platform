"use client";

import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Clock,
  ExternalLink,
  FileQuestion,
  ShieldAlert,
  Wrench,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui";
import { useLanguage } from "@/components/providers/language-provider";

const EXAMPLE_PAGES = [
  {
    code: "403",
    title: "Tidak Punya Akses (Forbidden)",
    description:
      "Ditampilkan ketika pengguna mencoba membuka halaman atau fitur yang tidak sesuai dengan permission role-nya.",
    href: "/forbidden",
    badge: "Akses",
    variant: "danger" as const,
    icon: ShieldAlert,
  },
  {
    code: "404",
    title: "Halaman Tidak Ditemukan (Not Found)",
    description:
      "Ditampilkan otomatis oleh Next.js (not-found.tsx) ketika URL yang diakses tidak terdaftar.",
    href: "/contoh-halaman-tidak-ditemukan",
    badge: "Routing",
    variant: "primary" as const,
    icon: FileQuestion,
  },
  {
    code: "500",
    title: "Error Halaman (Error Boundary)",
    description:
      "Simulasi tampilan Global Error Boundary (error.tsx) saat terjadi kesalahan runtime yang tidak terduga.",
    href: "/pages/error-demo",
    badge: "Runtime",
    variant: "warning" as const,
    icon: AlertTriangle,
  },
  {
    code: "Maintenance",
    title: "Mode Pemeliharaan",
    description:
      "Halaman informasi ketika sistem sedang menjalani pembaruan atau perbaikan terjadwal.",
    href: "/maintenance",
    badge: "Sistem",
    variant: "warning" as const,
    icon: Wrench,
  },
  {
    code: "Coming Soon",
    title: "Segera Hadir (Dalam Pengembangan)",
    description:
      "Placeholder halaman untuk modul atau fitur baru yang belum siap dirilis.",
    href: "/coming-soon",
    badge: "Template",
    variant: "default" as const,
    icon: Clock,
  },
];

export default function ExamplePagesCatalog() {
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("Contoh Halaman Sistem")}
        description={t("Pratinjau halaman status seperti error, tidak punya akses (403), tidak ditemukan (404), dan pemeliharaan.")}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {EXAMPLE_PAGES.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.code} className="flex flex-col justify-between">
              <CardHeader>
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    <Icon className="h-5 w-5" />
                  </div>
                  <Badge variant={item.variant}>{item.code}</Badge>
                </div>
                <CardTitle className="text-base">{t(item.title)}</CardTitle>
                <CardDescription>{t(item.description)}</CardDescription>
              </CardHeader>
              <CardContent>
                <Link href={item.href}>
                  <Button variant="outline" size="sm" className="w-full">
                    <ExternalLink className="h-4 w-4" />
                    {t("Buka Pratinjau")}
                  </Button>
                </Link>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
