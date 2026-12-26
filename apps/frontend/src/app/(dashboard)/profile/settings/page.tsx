"use client";

import React, { useState } from "react";
import Link from "next/link";
import { KeyRound, Save, UserRound } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Input,
} from "@/components/ui";
import { useAuth } from "@/components/providers/auth-provider";
import { useLanguage } from "@/components/providers/language-provider";
import { useToast } from "@/components/providers/toast-provider";
import { apiFetch } from "@/lib/api";

export default function AccountSettingsPage() {
  const { user, refreshAuth } = useAuth();
  const { t } = useLanguage();
  const { toast } = useToast();

  const [name, setName] = useState(user.name);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      await apiFetch("/profile", {
        method: "PATCH",
        body: { name, currentPassword, newPassword },
      });

      toast({ type: "success", title: t("Pengaturan akun diperbarui") });
      setCurrentPassword("");
      setNewPassword("");
      await refreshAuth();
    } catch (error) {
      toast({
        type: "error",
        title: t("Gagal memperbarui pengaturan akun"),
        description: error instanceof Error ? t(error.message) : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("Pengaturan Akun")}
        description={t("Ubah nama tampilan atau kata sandi akun Anda.")}
        actions={
          <Link href="/profile">
            <Button variant="outline" size="sm">
              <UserRound className="h-4 w-4" />
              {t("Profil Saya")}
            </Button>
          </Link>
        }
      />

      <Card className="max-w-3xl">
        <form onSubmit={handleSubmit}>
          <CardHeader>
            <CardTitle>{t("Detail Akun")}</CardTitle>
            <CardDescription>
              {t("Kosongkan password baru jika tidak ingin menggantinya.")}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <Input
              label={t("Nama Lengkap")}
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
            <Input label={t("Email")} value={user.email} disabled />

            <div className="space-y-4 border-t border-slate-100 pt-4 dark:border-slate-800">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <KeyRound className="h-3.5 w-3.5" />
                {t("Ganti Password (Opsional)")}
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  label={t("Password Saat Ini")}
                  type="password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  required={newPassword.length > 0}
                />
                <Input
                  label={t("Password Baru")}
                  type="password"
                  placeholder={t("Minimal 6 karakter")}
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                />
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" loading={saving}>
              <Save className="h-4 w-4" />
              {t("Simpan Perubahan")}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
