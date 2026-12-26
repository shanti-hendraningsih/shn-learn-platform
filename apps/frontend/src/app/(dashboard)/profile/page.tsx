"use client";

import Link from "next/link";
import { Settings2, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui";
import { useAuth } from "@/components/providers/auth-provider";
import { useLanguage } from "@/components/providers/language-provider";

const statusVariant = {
  ACTIVE: "success",
  INACTIVE: "warning",
  SUSPENDED: "danger",
} as const;

export default function ProfilePage() {
  const { user } = useAuth();
  const { t } = useLanguage();

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("Profil Saya")}
        description={t("Informasi profil akun, role, dan permission yang diberikan.")}
        actions={
          <Link href="/profile/settings">
            <Button variant="outline" size="sm">
              <Settings2 className="h-4 w-4" />
              {t("Pengaturan Akun")}
            </Button>
          </Link>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("Informasi Akun")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex items-center gap-4">
              <Avatar name={user.name} src={user.avatarUrl} size="lg" />
              <div className="min-w-0">
                <p className="break-words font-semibold text-slate-900 dark:text-slate-100">
                  {user.name}
                </p>
                <p className="break-all text-sm text-slate-500">{user.email}</p>
              </div>
            </div>

            <dl className="grid gap-4 border-t border-slate-100 pt-4 dark:border-slate-800 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium text-slate-500">
                  {t("Status Akun")}
                </dt>
                <dd className="mt-1">
                  <Badge variant={statusVariant[user.status]}>
                    {t(user.status)}
                  </Badge>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">
                  {t("ID Pengguna")}
                </dt>
                <dd className="mt-1 break-all font-mono text-xs text-slate-700 dark:text-slate-300">
                  {user.id}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("Role & Akses")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-slate-900 dark:text-slate-100">
                    {user.role.name}
                  </p>
                  {user.role.isSystem && (
                    <Badge variant="info">{t("Role Sistem")}</Badge>
                  )}
                </div>
                <p className="mt-1 break-all font-mono text-xs text-slate-500">
                  {user.role.slug}
                </p>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4 dark:border-slate-800">
              <p className="mb-3 text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t("Permission yang Dimiliki ({count})", {
                  count: user.permissions.length,
                })}
              </p>
              {user.permissions.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {user.permissions.map((permission) => (
                    <Badge
                      key={permission}
                      variant="outline"
                      className="text-[11px]"
                    >
                      {permission}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  {t("Belum ada permission yang diberikan.")}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
