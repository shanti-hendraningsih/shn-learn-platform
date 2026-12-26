import { Router } from "express";
import { prisma } from "../lib/prisma";
import { requirePermission } from "../middleware/auth";
import { asyncHandler } from "../utils/async-handler";

export const permissionsRouter = Router();

permissionsRouter.get(
  "/",
  requirePermission("roles.read"),
  asyncHandler(async (_req, res) => {
    const permissions = await prisma.permission.findMany({
      orderBy: [{ module: "asc" }, { key: "asc" }],
    });

    res.json({ data: permissions });
  })
);
