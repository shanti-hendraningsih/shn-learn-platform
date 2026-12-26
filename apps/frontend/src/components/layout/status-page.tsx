"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Home } from "lucide-react";
import { AppLogo } from "@/components/layout/app-logo";
import { useLanguage } from "@/components/providers/language-provider";
import { APP_CONFIG } from "@/config/app";
import { cn } from "@/lib/utils";

interface StatusPageProps {
  code: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  tone?: "indigo" | "rose" | "amber" | "sky";
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}

const toneClasses: Record<
  NonNullable<StatusPageProps["tone"]>,
  { badge: string; iconBox: string; glow: string; codeText: string }
> = {
  indigo: {
    badge: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800/60",
    iconBox: "bg-indigo-600/10 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400",
    glow: "from-indigo-500/15 via-violet-500/5 to-transparent",
    codeText: "text-indigo-600/15 dark:text-indigo-400/15",
  },
  rose: {
    badge: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800/60",
    iconBox: "bg-rose-600/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400",
    glow: "from-rose-500/15 via-orange-500/5 to-transparent",
    codeText: "text-rose-600/15 dark:text-rose-400/15",
  },
  amber: {
    badge: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60",
    iconBox: "bg-amber-500/15 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400",
    glow: "from-amber-500/15 via-yellow-500/5 to-transparent",
    codeText: "text-amber-600/15 dark:text-amber-400/15",
  },
  sky: {
    badge: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800/60",
    iconBox: "bg-sky-500/15 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400",
    glow: "from-sky-500/15 via-cyan-500/5 to-transparent",
    codeText: "text-sky-600/15 dark:text-sky-400/15",
  },
};

export function StatusPage({
  code,
  title,
  description,
  icon,
  tone = "indigo",
  primaryHref = "/dashboard",
  primaryLabel = "Ke Dashboard",
  secondaryHref = "/pages",
  secondaryLabel = "Daftar Contoh Halaman",
}: StatusPageProps) {
  const { t } = useLanguage();
  const styles = toneClasses[tone];

  return (
    <div className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-slate-50 px-6 py-8 dark:bg-slate-950">
      {/* Subtle Full-Page Radial Glow */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b",
          styles.glow
        )}
      />

      {/* Top Brand Header */}
      <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <AppLogo size="md" />
          <span className="text-base font-bold text-slate-900 dark:text-slate-100">
            {APP_CONFIG.name}
          </span>
        </Link>
        <span className={cn("rounded-full border px-3 py-1 text-xs font-semibold", styles.badge)}>
          {t(code)}
        </span>
      </header>

      {/* Main Full-Page Hero Content */}
      <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center py-16 text-center">
        <div
          aria-hidden="true"
          className={cn(
            "select-none text-7xl font-black tracking-tight sm:text-8xl",
            styles.codeText
          )}
        >
          {code.replace(/^Error\s+/i, "")}
        </div>

        <div
          className={cn(
            "-mt-6 mb-5 flex h-16 w-16 items-center justify-center rounded-2xl backdrop-blur-sm",
            styles.iconBox
          )}
        >
          {icon}
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-100">
          {t(title)}
        </h1>
        <p className="mt-3 max-w-lg text-base leading-relaxed text-slate-600 dark:text-slate-400">
          {t(description)}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={primaryHref}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-indigo-700"
          >
            <Home className="h-4 w-4" />
            {t(primaryLabel)}
          </Link>
          <Link
            href={secondaryHref}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            {t(secondaryLabel)}
          </Link>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 mx-auto w-full max-w-5xl text-center text-xs text-slate-400 dark:text-slate-600">
        {APP_CONFIG.name} &bull; {t(APP_CONFIG.tagline)}
      </footer>
    </div>
  );
}
