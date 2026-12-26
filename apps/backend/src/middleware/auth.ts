import type { NextFunction, Request, Response } from "express";
import type { AuthUser } from "@app/shared";
import { findActiveAuthUser, hasPermission } from "../lib/auth";
import { verifyAccessToken } from "../lib/jwt";

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return null;
  }
  const token = header.slice(7).trim();
  return token.length > 0 ? token : null;
}

async function resolveRequestUser(req: Request): Promise<AuthUser | null> {
  const token = extractBearerToken(req);
  if (!token) return null;

  const payload = await verifyAccessToken(token);
  if (!payload) return null;

  return findActiveAuthUser(payload.userId);
}

export async function optionalAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  req.user = (await resolveRequestUser(req)) ?? undefined;
  next();
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const user = await resolveRequestUser(req);
  if (!user) {
    res.status(401).json({
      error: "Sesi tidak valid atau telah berakhir. Silakan login kembali.",
    });
    return;
  }
  req.user = user;
  next();
}

export function requirePermission(permissionKey: string) {
  return async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    const user = req.user ?? (await resolveRequestUser(req));
    if (!user) {
      res.status(401).json({
        error: "Sesi tidak valid atau telah berakhir. Silakan login kembali.",
      });
      return;
    }

    req.user = user;

    if (!hasPermission(user, permissionKey)) {
      res.status(403).json({
        error: `Akses ditolak. Membutuhkan izin: ${permissionKey}`,
      });
      return;
    }

    next();
  };
}
