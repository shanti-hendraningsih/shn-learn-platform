"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { getAccessToken } from "@/lib/auth-storage";
import { DEFAULT_PUBLIC_SETTINGS } from "@/lib/default-settings";
import { applyThemeAccent } from "@/lib/theme-accent";
import type { PublicAppSettings } from "@/types";
import { useLanguage } from "@/components/providers/language-provider";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { AppLogo } from "@/components/layout/app-logo";
import { APP_CONFIG } from "@/config/app";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { t } = useLanguage();
  const [settings, setSettings] = useState<PublicAppSettings>(
    DEFAULT_PUBLIC_SETTINGS
  );

  useEffect(() => {
    applyThemeAccent(settings.primary_accent);
  }, [settings.primary_accent]);

  useEffect(() => {
    const token = getAccessToken();
    if (token) {
      apiFetch<{ user: { role: { slug: string } } }>("/auth/me")
        .then((res) => router.replace(res.user.role.slug === "student" ? "/student" : res.user.role.slug === "tutor" ? "/tutor" : "/dashboard"))
        .catch(() => {
          // invalid token already cleared by apiFetch
        });
    }

    apiFetch<{ data: PublicAppSettings }>("/settings/public", {
      skipAuth: true,
    })
      .then((res) => {
        if (res.data) setSettings(res.data);
      })
      .catch(() => {
        // use default brand settings when backend isn't reachable
      });
  }, [router]);

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
      <div className="absolute right-4 top-4">
        <LanguageSwitcher />
      </div>
      <div className="mb-8 text-center">
        <AppLogo name={settings.site_name} size="lg" className="mx-auto mb-3" />
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          {settings.site_name || APP_CONFIG.name}
        </h1>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-sm">
          {t(settings.site_description || APP_CONFIG.description)}
        </p>
      </div>
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}
