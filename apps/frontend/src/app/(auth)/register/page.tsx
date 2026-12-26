"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, User } from "lucide-react";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
} from "@/components/ui";
import { useToast } from "@/components/providers/toast-provider";
import { apiFetch } from "@/lib/api";
import { setAccessToken } from "@/lib/auth-storage";
import type { AuthUser } from "@/types";
import { useLanguage } from "@/components/providers/language-provider";

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useLanguage();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await apiFetch<{ token: string; user: AuthUser }>(
        "/auth/register",
        {
          method: "POST",
          skipAuth: true,
          body: { name, email, password },
        }
      );

      setAccessToken(data.token);
      toast({
        type: "success",
        title: t("Registrasi berhasil"),
        description: t("Akun Anda telah aktif."),
      });
      router.replace("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error ? t(err.message) : t("Tidak dapat terhubung ke server.")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="shadow-xl border-slate-200/80 dark:border-slate-800">
      <CardHeader>
        <CardTitle className="text-xl">{t("Buat Akun Baru")}</CardTitle>
        <CardDescription>
          {t("Isi data di bawah untuk mendaftar dengan role default sistem.")}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label={t("Nama Lengkap")}
            placeholder={t("Contoh: Budi Santoso")}
            value={name}
            onChange={(e) => setName(e.target.value)}
            leftIcon={<User className="h-4 w-4" />}
            required
          />
          <Input
            label={t("Email")}
            type="email"
            placeholder={t("nama@perusahaan.com")}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftIcon={<Mail className="h-4 w-4" />}
            required
          />
          <Input
            label={t("Password")}
            type="password"
            placeholder={t("Minimal 6 karakter")}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            leftIcon={<Lock className="h-4 w-4" />}
            required
          />
          <Button type="submit" className="w-full" loading={loading}>
            {t("Daftar")}
          </Button>
        </form>

        <p className="text-center text-xs text-slate-500 dark:text-slate-400">
          {t("Sudah memiliki akun?")}{" "}
          <Link
            href="/login"
            className="font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
          >
            {t("Masuk di sini")}
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
