import { Router } from "express";
import { prisma } from "../lib/prisma";
import { requirePermission, type AuthenticatedRequest } from "../middleware/auth";
import { asyncHandler } from "../utils/async-handler";

export const tutorPortalRouter = Router();

tutorPortalRouter.get(
  "/",
  requirePermission("tutor.portal"),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const tutor = await prisma.tutor.findUnique({
      where: { userId: req.user!.id },
      select: {
        id: true,
        code: true,
        name: true,
        expertise: true,
        organization: { select: { name: true, phone: true, email: true } },
        classes: {
          where: { status: { not: "CANCELLED" } },
          orderBy: { name: "asc" },
          select: {
            id: true,
            code: true,
            name: true,
            status: true,
            course: { select: { name: true, subject: true, grade: true } },
            subject: { select: { name: true } },
            schedules: { orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }] },
            enrollments: {
              where: { status: "ACTIVE", student: { status: "ACTIVE" } },
              orderBy: { student: { name: "asc" } },
              select: { id: true, student: { select: { id: true, code: true, name: true, grade: true, school: true } } },
            },
          },
        },
      },
    });

    if (!tutor) {
      res.status(404).json({ error: "Profil tutor belum terhubung ke akun ini. Hubungi administrator bimbel." });
      return;
    }

    res.json({ data: tutor });
  })
);
