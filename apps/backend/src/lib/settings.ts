import type { PublicAppSettings } from "@app/shared";
import { prisma } from "./prisma";

export const DEFAULT_PUBLIC_SETTINGS: PublicAppSettings = {
  site_name: "NexusAdmin",
  site_description:
    "Template Aplikasi Web Modern dengan Next.js, Express, PostgreSQL & Prisma",
  support_email: "support@example.com",
  allow_registration: true,
  maintenance_mode: false,
  items_per_page: 10,
  primary_accent: "indigo",
};

export async function getPublicSettings(): Promise<PublicAppSettings> {
  try {
    const rows = await prisma.appSetting.findMany({
      where: { isPublic: true },
    });

    const map = new Map(rows.map((r) => [r.key, r.value]));

    return {
      site_name: map.get("site_name") ?? DEFAULT_PUBLIC_SETTINGS.site_name,
      site_description:
        map.get("site_description") ?? DEFAULT_PUBLIC_SETTINGS.site_description,
      support_email:
        map.get("support_email") ?? DEFAULT_PUBLIC_SETTINGS.support_email,
      allow_registration:
        (map.get("allow_registration") ??
          String(DEFAULT_PUBLIC_SETTINGS.allow_registration)) === "true",
      maintenance_mode:
        (map.get("maintenance_mode") ??
          String(DEFAULT_PUBLIC_SETTINGS.maintenance_mode)) === "true",
      items_per_page: Number(
        map.get("items_per_page") ?? DEFAULT_PUBLIC_SETTINGS.items_per_page
      ),
      primary_accent:
        map.get("primary_accent") ?? DEFAULT_PUBLIC_SETTINGS.primary_accent,
    };
  } catch {
    return DEFAULT_PUBLIC_SETTINGS;
  }
}

export async function getSettingValue(
  key: string,
  fallback = ""
): Promise<string> {
  try {
    const row = await prisma.appSetting.findUnique({ where: { key } });
    return row?.value ?? fallback;
  } catch {
    return fallback;
  }
}
