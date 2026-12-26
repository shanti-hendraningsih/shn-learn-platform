import type { NextFunction, Request, Response } from "express";
import { prisma } from "../lib/prisma";

interface RateLimitConfig {
  enabled: boolean;
  windowSeconds: number;
  maxRequests: number;
}

interface BucketEntry {
  count: number;
  resetAt: number;
}

const DEFAULT_CONFIG: RateLimitConfig = {
  enabled: true,
  windowSeconds: 60,
  maxRequests: 120,
};

let cachedConfig: RateLimitConfig | null = null;
let cacheExpiresAt = 0;
const buckets = new Map<string, BucketEntry>();

export function invalidateRateLimitCache() {
  cachedConfig = null;
  cacheExpiresAt = 0;
}

async function getRateLimitConfig(): Promise<RateLimitConfig> {
  const now = Date.now();
  if (cachedConfig && now < cacheExpiresAt) {
    return cachedConfig;
  }

  try {
    const rows = await prisma.appSetting.findMany({
      where: {
        key: {
          in: [
            "rate_limit_enabled",
            "rate_limit_window_seconds",
            "rate_limit_max_requests",
          ],
        },
      },
    });

    const map = new Map(rows.map((r) => [r.key, r.value]));
    const enabled = map.has("rate_limit_enabled")
      ? map.get("rate_limit_enabled") === "true"
      : DEFAULT_CONFIG.enabled;
    const windowSeconds = Math.min(
      3600,
      Math.max(10, Number(map.get("rate_limit_window_seconds")) || DEFAULT_CONFIG.windowSeconds)
    );
    const maxRequests = Math.min(
      10000,
      Math.max(10, Number(map.get("rate_limit_max_requests")) || DEFAULT_CONFIG.maxRequests)
    );

    cachedConfig = { enabled, windowSeconds, maxRequests };
    cacheExpiresAt = now + 15_000;
    return cachedConfig;
  } catch {
    return DEFAULT_CONFIG;
  }
}

export async function rateLimitMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const config = await getRateLimitConfig();
  if (!config.enabled) {
    next();
    return;
  }

  const now = Date.now();
  const windowMs = config.windowSeconds * 1000;
  const key = req.ip || req.socket.remoteAddress || "unknown";

  if (buckets.size > 5000) {
    for (const [k, entry] of buckets.entries()) {
      if (entry.resetAt <= now) buckets.delete(k);
    }
  }

  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    res.setHeader("X-RateLimit-Limit", String(config.maxRequests));
    res.setHeader("X-RateLimit-Remaining", String(config.maxRequests - 1));
    res.setHeader("X-RateLimit-Reset", String(Math.ceil((now + windowMs) / 1000)));
    next();
    return;
  }

  existing.count += 1;
  const remaining = Math.max(0, config.maxRequests - existing.count);
  res.setHeader("X-RateLimit-Limit", String(config.maxRequests));
  res.setHeader("X-RateLimit-Remaining", String(remaining));
  res.setHeader("X-RateLimit-Reset", String(Math.ceil(existing.resetAt / 1000)));

  if (existing.count > config.maxRequests) {
    res.status(429).json({
      error: "Terlalu banyak permintaan. Silakan coba lagi beberapa saat lagi.",
    });
    return;
  }

  next();
}
