"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Mail } from "lucide-react";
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

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { t } = useLanguage();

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
        "/auth/login",
        {
          method: "POST",
          skipAuth: true,
          body: { email, password },
        }
      );

      setAccessToken(data.token);
      toast({
        type: "success",
        title: t("Login berhasil"),
        description: t("Selamat datang, {name}", { name: data.user.name }),
      });

      const redirectTarget = searchParams.get("redirect");
      const safeRedirect = data.user.role.slug === "student"
        ? "/student"
        : data.user.role.slug === "tutor"
          ? "/tutor"
          : redirectTarget && redirectTarget.startsWith("/")
            ? redirectTarget
            : "/dashboard";
      router.replace(safeRedirect);
    } catch (err) {
      setError(
        err instanceof Error ? t(err.message) : t("Tidak dapat terhubung ke server.")
      );
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  return (
    <Card className="shadow-xl border-slate-200/80 dark:border-slate-800">
      <CardHeader>
        <CardTitle className="text-xl">{t("Masuk ke Akun")}</CardTitle>
        <CardDescription>
          {t("Masuk untuk melihat informasi belajar dan layanan bimbel.")}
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
            label={t("Email")}
            type="email"
            placeholder="admin@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            leftIcon={<Mail className="h-4 w-4" />}
            required
          />
          <Input
            label={t("Password")}
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            leftIcon={<Lock className="h-4 w-4" />}
            required
          />
          <Button type="submit" className="w-full" loading={loading}>
            {t("Masuk")}
          </Button>
        </form>

        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 text-xs space-y-2">
          <p className="font-semibold text-slate-600 dark:text-slate-300">
            {t("Akun Demo (Seed):")}
          </p>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => fillDemo("admin@example.com", "Admin123!")}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 hover:border-indigo-400 cursor-pointer"
            >
              Super Admin
            </button>
            <button
              type="button"
              onClick={() => fillDemo("manager@example.com", "Manager123!")}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 hover:border-indigo-400 cursor-pointer"
            >
              Manager
            </button>
            <button
              type="button"
              onClick={() => fillDemo("staff@example.com", "Staff123!")}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 hover:border-indigo-400 cursor-pointer"
            >
              Staff
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-slate-500 dark:text-slate-400">
          {t("Belum punya akun?")}{" "}
          <Link
            href="/register"
            className="font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
          >
            {t("Daftar sekarang")}
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
