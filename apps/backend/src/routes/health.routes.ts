import { Router } from "express";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../utils/async-handler";

export const healthRouter = Router();

healthRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({ status: "ok", database: "connected" });
    } catch (error) {
      res.status(500).json({
        status: "error",
        database: "disconnected",
        message: error instanceof Error ? error.message : "Database error",
      });
    }
  })
);
