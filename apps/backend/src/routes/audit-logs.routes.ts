import { Router } from "express";
import { prisma } from "../lib/prisma";
import { requirePermission } from "../middleware/auth";
import { asyncHandler } from "../utils/async-handler";

export const auditLogsRouter = Router();

auditLogsRouter.get(
  "/",
  requirePermission("audit.read"),
  asyncHandler(async (req, res) => {
    const entity = String(req.query.entity ?? "").trim();
    const page = Math.max(1, Number(req.query.page ?? 1));
    const pageSize = Math.min(50, Math.max(1, Number(req.query.pageSize ?? 15)));

    const where = entity ? { entity } : {};

    const [total, logs] = await Promise.all([
      prisma.auditLog.count({ where }),
      prisma.auditLog.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: { id: true, name: true, email: true },
          },
        },
      }),
    ]);

    res.json({
      data: logs,
      meta: {
        total,
        page,
        pageSize,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
    });
  })
);
