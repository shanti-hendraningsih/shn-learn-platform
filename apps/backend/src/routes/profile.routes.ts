import { Router } from "express";
import bcrypt from "bcryptjs";
import { updateProfileSchema } from "@app/shared";
import { prisma } from "../lib/prisma";
import { recordAuditLog } from "../lib/audit";
import { requireAuth, type AuthenticatedRequest } from "../middleware/auth";
import { asyncHandler } from "../utils/async-handler";

export const profileRouter = Router();

profileRouter.patch(
  "/",
  requireAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const authUser = req.user!;
    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.errors[0]?.message ?? "Data profil tidak valid",
      });
      return;
    }

    const { name, currentPassword, newPassword } = parsed.data;
    const updateData: { name: string; passwordHash?: string } = { name };

    if (newPassword && newPassword.trim().length > 0) {
      if (!currentPassword) {
        res.status(400).json({
          error: "Masukkan password saat ini untuk mengganti password.",
        });
        return;
      }

      const existing = await prisma.user.findUnique({
        where: { id: authUser.id },
      });
      if (!existing) {
        res.status(404).json({ error: "Pengguna tidak ditemukan." });
        return;
      }

      const valid = await bcrypt.compare(currentPassword, existing.passwordHash);
      if (!valid) {
        res.status(400).json({ error: "Password saat ini tidak sesuai." });
        return;
      }

      updateData.passwordHash = await bcrypt.hash(newPassword, 10);
    }

    const updated = await prisma.user.update({
      where: { id: authUser.id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        status: true,
      },
    });

    await recordAuditLog({
      userId: authUser.id,
      action: "UPDATE_PROFILE",
      entity: "User",
      entityId: authUser.id,
      details: { changedPassword: Boolean(updateData.passwordHash) },
      ipAddress: req.ip,
    });

    res.json({ user: updated });
  })
);
