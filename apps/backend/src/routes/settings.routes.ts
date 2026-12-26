import { Router } from "express";
import { updateSettingsSchema } from "@app/shared";
import { prisma } from "../lib/prisma";
import { recordAuditLog } from "../lib/audit";
import { getPublicSettings } from "../lib/settings";
import {
  requirePermission,
  type AuthenticatedRequest,
} from "../middleware/auth";
import { invalidateRateLimitCache } from "../middleware/rate-limit";
import { asyncHandler } from "../utils/async-handler";

export const settingsRouter = Router();

settingsRouter.get(
  "/public",
  asyncHandler(async (_req, res) => {
    const settings = await getPublicSettings();
    res.json({ data: settings });
  })
);

settingsRouter.get(
  "/",
  requirePermission("settings.read"),
  asyncHandler(async (_req, res) => {
    const settings = await prisma.appSetting.findMany({
      orderBy: [{ group: "asc" }, { key: "asc" }],
    });

    res.json({ data: settings });
  })
);

settingsRouter.patch(
  "/",
  requirePermission("settings.update"),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const parsed = updateSettingsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.errors[0]?.message ?? "Data konfigurasi tidak valid",
      });
      return;
    }

    await prisma.$transaction(
      parsed.data.settings.map((item) =>
        prisma.appSetting.upsert({
          where: { key: item.key },
          update: { value: item.value },
          create: {
            key: item.key,
            value: item.value,
            group: item.key.startsWith("rate_limit_") ? "security" : "general",
            type:
              item.value === "true" || item.value === "false"
                ? "boolean"
                : /^\d+$/.test(item.value)
                  ? "number"
                  : "string",
            label: item.key,
          },
        })
      )
    );

    invalidateRateLimitCache();

    await recordAuditLog({
      userId: req.user!.id,
      action: "UPDATE_SETTINGS",
      entity: "AppSetting",
      details: { keys: parsed.data.settings.map((s) => s.key) },
      ipAddress: req.ip,
    });

    const updated = await prisma.appSetting.findMany({
      orderBy: [{ group: "asc" }, { key: "asc" }],
    });

    res.json({
      data: updated,
      message: "Konfigurasi berhasil disimpan.",
    });
  })
);
