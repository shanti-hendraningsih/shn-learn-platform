import { Router } from "express";
import { AttendanceStatus } from "@prisma/client";
import { prisma } from "../lib/prisma";
import { recordAuditLog } from "../lib/audit";
import { requirePermission, type AuthenticatedRequest } from "../middleware/auth";
import { asyncHandler } from "../utils/async-handler";

export const attendanceRouter = Router();
const validStatuses = new Set<string>(Object.values(AttendanceStatus));

function parseDate(value: unknown) {
  const raw = String(value ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
  const date = new Date(`${raw}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== raw
    ? null
    : date;
}

attendanceRouter.get(
  "/classes",
  requirePermission("attendance.read"),
  asyncHandler(async (_req, res) => {
    const classes = await prisma.learningClass.findMany({
      where: { status: { not: "CANCELLED" } },
      orderBy: [{ status: "asc" }, { name: "asc" }],
      select: {
        id: true,
        code: true,
        name: true,
        schedule: true,
        status: true,
        course: { select: { name: true } },
      },
    });
    res.json({ data: classes });
  })
);

attendanceRouter.get(
  "/",
  requirePermission("attendance.read"),
  asyncHandler(async (req, res) => {
    const classId = String(req.query.classId ?? "");
    const date = parseDate(req.query.date);
    if (!classId || !date) {
      res.status(400).json({ error: "Kelas dan tanggal absensi wajib dipilih." });
      return;
    }

    const learningClass = await prisma.learningClass.findUnique({
      where: { id: classId },
      select: { id: true, code: true, name: true, course: { select: { name: true } } },
    });
    if (!learningClass) {
      res.status(404).json({ error: "Kelas tidak ditemukan." });
      return;
    }

    const enrollments = await prisma.enrollment.findMany({
      where: { classId, status: "ACTIVE", student: { status: "ACTIVE" } },
      orderBy: { student: { name: "asc" } },
      select: { student: { select: { id: true, code: true, name: true, grade: true } } },
    });
    const records = await prisma.attendance.findMany({
      where: { classId, date },
      select: { studentId: true, status: true, notes: true },
    });
    const byStudentId = new Map(records.map((record) => [record.studentId, record]));

    res.json({
      class: learningClass,
      date: date.toISOString().slice(0, 10),
      data: enrollments.map(({ student }) => ({
        ...student,
        status: byStudentId.get(student.id)?.status ?? null,
        notes: byStudentId.get(student.id)?.notes ?? "",
      })),
    });
  })
);

attendanceRouter.put(
  "/",
  requirePermission("attendance.update"),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const classId = typeof req.body?.classId === "string" ? req.body.classId : "";
    const date = parseDate(req.body?.date);
    const input = Array.isArray(req.body?.records) ? req.body.records : null;
    if (!classId || !date || !input || input.length === 0 || input.length > 500) {
      res.status(400).json({ error: "Pilih kelas, tanggal, dan minimal satu absensi." });
      return;
    }

    const cleaned = new Map<string, { studentId: string; status: AttendanceStatus; notes: string | null }>();
    for (const raw of input as unknown[]) {
      if (!raw || typeof raw !== "object") {
        res.status(400).json({ error: "Format data absensi tidak valid." });
        return;
      }
      const record = raw as Record<string, unknown>;
      const studentId = typeof record.studentId === "string" ? record.studentId : "";
      const status = typeof record.status === "string" ? record.status : "";
      if (!studentId || !validStatuses.has(status) || cleaned.has(studentId)) {
        res.status(400).json({ error: "Siswa atau status absensi tidak valid." });
        return;
      }
      cleaned.set(studentId, {
        studentId,
        status: status as AttendanceStatus,
        notes: typeof record.notes === "string" && record.notes.trim() ? record.notes.trim() : null,
      });
    }

    const enrollments = await prisma.enrollment.findMany({
      where: {
        classId,
        status: "ACTIVE",
        studentId: { in: [...cleaned.keys()] },
        student: { status: "ACTIVE" },
      },
      select: { id: true, studentId: true },
    });
    if (enrollments.length !== cleaned.size) {
      res.status(400).json({ error: "Semua siswa harus terdaftar aktif pada kelas yang dipilih." });
      return;
    }

    const records = [...cleaned.values()];
    const enrollmentIdByStudentId = new Map(enrollments.map((item) => [item.studentId, item.id]));
    await prisma.$transaction(
      records.map((record) =>
        prisma.attendance.upsert({
          where: { classId_studentId_date: { classId, studentId: record.studentId, date } },
          create: { ...record, classId, date, enrollmentId: enrollmentIdByStudentId.get(record.studentId), markedById: req.user!.id },
          update: { status: record.status, notes: record.notes, enrollmentId: enrollmentIdByStudentId.get(record.studentId), markedById: req.user!.id },
        })
      )
    );

    await recordAuditLog({
      userId: req.user!.id,
      action: "SAVE_ATTENDANCE",
      entity: "Attendance",
      entityId: classId,
      details: { date: date.toISOString().slice(0, 10), count: records.length },
      ipAddress: req.ip,
    });
    res.json({ message: "Absensi berhasil disimpan.", count: records.length });
  })
);
