"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import { AppLogo } from "@/components/layout/app-logo";
import { useLanguage } from "@/components/providers/language-provider";
import { APP_CONFIG } from "@/config/app";

export default function GlobalErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { t } = useLanguage();
  useEffect(() => {
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-slate-50 px-6 py-8 dark:bg-slate-950">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b from-rose-500/15 via-orange-500/5 to-transparent"
      />

      <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <AppLogo size="md" />
          <span className="text-base font-bold text-slate-900 dark:text-slate-100">
            {APP_CONFIG.name}
          </span>
        </Link>
        <span className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/60 dark:text-rose-300">
          Error 500
        </span>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center py-16 text-center">
        <div
          aria-hidden="true"
          className="select-none text-7xl font-black tracking-tight text-rose-600/15 sm:text-8xl dark:text-rose-400/15"
        >
          500
        </div>

        <div className="-mt-6 mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-600/10 text-rose-600 backdrop-blur-sm dark:bg-rose-500/15 dark:text-rose-400">
          <AlertTriangle className="h-8 w-8" />
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-100">
          {t("Ups, Ada Masalah Teknis")}
        </h1>
        <p className="mt-3 max-w-lg text-base leading-relaxed text-slate-600 dark:text-slate-400">
          {error.message || t("Terjadi kesalahan yang tidak terduga saat memuat halaman ini.")}
        </p>
        {error.digest && (
          <p className="mt-2 font-mono text-xs text-slate-400">
            Digest: {error.digest}
          </p>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700"
          >
            <RotateCcw className="h-4 w-4" />
            {t("Coba Lagi")}
          </button>
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Home className="h-4 w-4" />
            {t("Ke Dashboard")}
          </Link>
        </div>
      </main>

      <footer className="relative z-10 mx-auto w-full max-w-5xl text-center text-xs text-slate-400 dark:text-slate-600">
        {APP_CONFIG.name} &bull; {t(APP_CONFIG.tagline)}
      </footer>
    </div>
  );
}
