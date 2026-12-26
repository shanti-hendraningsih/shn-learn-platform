import { Router } from "express";
import { prisma } from "../lib/prisma";
import { requirePermission, type AuthenticatedRequest } from "../middleware/auth";
import { asyncHandler } from "../utils/async-handler";

export const studentPortalRouter = Router();

studentPortalRouter.get(
  "/",
  requirePermission("student.portal"),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const student = await prisma.student.findUnique({
      where: { userId: req.user!.id },
      select: {
        id: true,
        code: true,
        name: true,
        email: true,
        school: true,
        grade: true,
        organization: { select: { name: true, phone: true, email: true } },
        enrollments: {
          where: { status: "ACTIVE" },
          orderBy: { enrolledAt: "desc" },
          select: {
            id: true,
            code: true,
            class: {
              select: {
                id: true,
                code: true,
                name: true,
                status: true,
                course: { select: { name: true, subject: true, grade: true } },
                subject: { select: { name: true } },
                tutor: { select: { name: true } },
                schedules: { orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }] },
              },
            },
          },
        },
        attendances: {
          orderBy: { date: "desc" },
          take: 12,
          select: { id: true, date: true, status: true, notes: true, class: { select: { name: true } } },
        },
      },
    });

    if (!student) {
      res.status(404).json({ error: "Profil siswa belum terhubung ke akun ini. Hubungi administrator bimbel." });
      return;
    }

    res.json({ data: student });
  })
);
