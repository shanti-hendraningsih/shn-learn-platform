import { Router } from "express";
import { prisma } from "../lib/prisma";
import { requirePermission } from "../middleware/auth";
import { asyncHandler } from "../utils/async-handler";

export const dashboardRouter = Router();

dashboardRouter.get(
  "/",
  requirePermission("dashboard.view"),
  asyncHandler(async (_req, res) => {
    const [
      totalUsers,
      activeUsers,
      totalRoles,
      totalItems,
      activeItems,
      itemAmountSum,
      categoryGroups,
      recentLogs,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { status: "ACTIVE" } }),
      prisma.role.count(),
      prisma.dataItem.count(),
      prisma.dataItem.count({ where: { status: "ACTIVE" } }),
      prisma.dataItem.aggregate({ _sum: { amount: true } }),
      prisma.dataItem.groupBy({
        by: ["category"],
        _count: { id: true },
        _sum: { amount: true },
        orderBy: { _count: { id: "desc" } },
      }),
      prisma.auditLog.findMany({
        take: 6,
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true, email: true } } },
      }),
    ]);

    res.json({
      summary: {
        totalUsers,
        activeUsers,
        totalRoles,
        totalItems,
        activeItems,
        totalAmount: itemAmountSum._sum.amount ?? 0,
      },
      categoryGroups: categoryGroups.map((group) => ({
        category: group.category,
        count: group._count.id,
        totalAmount: group._sum.amount ?? 0,
      })),
      recentLogs: recentLogs.map((log) => ({
        id: log.id,
        action: log.action,
        entity: log.entity,
        createdAt: log.createdAt.toISOString(),
        user: log.user,
      })),
    });
  })
);
