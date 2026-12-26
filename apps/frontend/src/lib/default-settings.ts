import type { PublicAppSettings } from "@/types";
import { APP_CONFIG } from "@/config/app";

export const DEFAULT_PUBLIC_SETTINGS: PublicAppSettings = {
  site_name: APP_CONFIG.name,
  site_description: APP_CONFIG.description,
  support_email: "support@example.com",
  allow_registration: true,
  maintenance_mode: false,
  items_per_page: 10,
  primary_accent: "indigo",
};
