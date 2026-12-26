import { Router } from "express";
import { prisma } from "../lib/prisma";
import { recordAuditLog } from "../lib/audit";
import { requirePermission, type AuthenticatedRequest } from "../middleware/auth";
import { asyncHandler } from "../utils/async-handler";

export const bimbelRouter = Router();

const modules = {
  students: {
    model: "student", permission: "students", searchable: ["code", "name", "email", "phone", "school"],
    fields: ["code", "name", "email", "phone", "birthDate", "school", "grade", "guardianName", "guardianPhone", "address", "status", "notes"],
    required: ["code", "name"], unique: ["code"], include: undefined,
  },
  tutors: {
    model: "tutor", permission: "tutors", searchable: ["code", "name", "email", "phone", "expertise"],
    fields: ["code", "name", "email", "phone", "expertise", "status", "notes"],
    required: ["code", "name"], unique: ["code", "email"], include: undefined,
  },
  courses: {
    model: "course", permission: "courses", searchable: ["code", "name", "subject", "grade"],
    fields: ["code", "name", "subject", "grade", "description", "price", "durationWeeks", "isActive"],
    required: ["code", "name", "subject", "price"], unique: ["code"], include: undefined,
  },
  classes: {
    model: "learningClass", permission: "classes", searchable: ["code", "name", "schedule"],
    fields: ["code", "name", "courseId", "tutorId", "schedule", "startDate", "endDate", "capacity", "status"],
    required: ["code", "name", "courseId"], unique: ["code"],
    include: { course: { select: { id: true, code: true, name: true } }, tutor: { select: { id: true, code: true, name: true } } },
  },
  enrollments: {
    model: "enrollment", permission: "enrollments", searchable: ["code"],
    fields: ["code", "studentId", "classId", "enrolledAt", "status", "fee", "discount", "notes"],
    required: ["code", "studentId", "classId", "fee"], unique: ["code"],
    include: { student: { select: { id: true, code: true, name: true } }, class: { select: { id: true, code: true, name: true } } },
  },
  schedules: {
    model: "schedule", permission: "schedules", searchable: ["room", "startTime", "endTime"],
    fields: ["classId", "dayOfWeek", "startTime", "endTime", "room", "startDate", "endDate"],
    required: ["classId", "dayOfWeek", "startTime", "endTime"], unique: [],
    include: { class: { select: { id: true, code: true, name: true } } },
  },
} as const;

type ModuleName = keyof typeof modules;
type Config = (typeof modules)[ModuleName];
// Prisma exposes each model delegate with a different generic type; configuration limits
// delegate access and input fields to this module's explicit allowlist.
const delegate = (model: Config["model"]) =>
  (prisma as unknown as Record<string, unknown>)[model] as {
    count(args: unknown): Promise<number>;
    findMany(args: unknown): Promise<unknown[]>;
    findUnique(args: unknown): Promise<Record<string, unknown> | null>;
    create(args: unknown): Promise<Record<string, unknown>>;
    update(args: unknown): Promise<Record<string, unknown>>;
    delete(args: unknown): Promise<unknown>;
  };

function cleanData(config: Config, value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  const data: Record<string, unknown> = {};
  for (const key of config.fields) {
    if (Object.hasOwn(input, key)) data[key] = input[key];
  }
  if (config.required.some((key) => data[key] === undefined || data[key] === null || data[key] === "")) return null;
  for (const key of ["price", "fee", "discount"]) {
    if (key in data) {
      const number = Number(data[key]);
      if (!Number.isFinite(number) || number < 0) return null;
      data[key] = number;
    }
  }
  for (const key of ["capacity", "durationWeeks", "dayOfWeek"]) {
    if (key in data) {
      const number = Number(data[key]);
      if (!Number.isInteger(number) || (key === "dayOfWeek" ? number < 0 || number > 6 : number < 1)) return null;
      data[key] = number;
    }
  }
  if (typeof data.isActive === "string") data.isActive = data.isActive === "true";
  for (const key of ["birthDate", "startDate", "endDate", "enrolledAt"]) {
    if (typeof data[key] === "string" && data[key]) {
      const date = new Date(data[key]);
      if (Number.isNaN(date.getTime())) return null;
      data[key] = date;
    } else if (data[key] === "") data[key] = null;
  }
  for (const key of ["email", "phone", "school", "grade", "guardianName", "guardianPhone", "address", "expertise", "description", "notes", "tutorId", "schedule"]) {
    if (data[key] === "") data[key] = null;
  }
  if (typeof data.code === "string") data.code = data.code.trim().toUpperCase();
  return data;
}

for (const moduleName of Object.keys(modules) as ModuleName[]) {
  const config = modules[moduleName];
  const model = delegate(config.model);
  const prefix = `/${moduleName}`;

  bimbelRouter.get(prefix, requirePermission(`${config.permission}.read`), asyncHandler(async (req, res) => {
    const search = String(req.query.search ?? "").trim();
    const page = Math.max(1, Number(req.query.page ?? 1));
    const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize ?? 10)));
    const where = search ? { OR: config.searchable.map((field) => ({ [field]: { contains: search, mode: "insensitive" } })) } : {};
    const [total, data] = await Promise.all([
      model.count({ where }),
      model.findMany({ where, skip: (page - 1) * pageSize, take: pageSize, orderBy: { createdAt: "desc" }, ...(config.include ? { include: config.include } : {}) }),
    ]);
    res.json({ data, meta: { total, page, pageSize, totalPages: Math.max(1, Math.ceil(total / pageSize)) } });
  }));

  bimbelRouter.post(prefix, requirePermission(`${config.permission}.create`), asyncHandler(async (req: AuthenticatedRequest, res) => {
    const data = cleanData(config, req.body);
    if (!data) { res.status(400).json({ error: "Data wajib diisi dengan format yang valid." }); return; }
    try {
      const created = await model.create({ data, ...(config.include ? { include: config.include } : {}) });
      await recordAuditLog({ userId: req.user!.id, action: `CREATE_${moduleName.toUpperCase()}`, entity: moduleName, entityId: String(created.id), details: { code: String(created.code ?? "") }, ipAddress: req.ip });
      res.status(201).json({ data: created });
    } catch (error) {
      if ((error as { code?: string }).code === "P2002") { res.status(409).json({ error: "Kode atau email sudah digunakan." }); return; }
      throw error;
    }
  }));

  bimbelRouter.patch(`${prefix}/:id`, requirePermission(`${config.permission}.update`), asyncHandler(async (req: AuthenticatedRequest, res) => {
    const id = String(req.params.id);
    const data = cleanData(config, req.body);
    if (!data) { res.status(400).json({ error: "Data wajib diisi dengan format yang valid." }); return; }
    const existing = await model.findUnique({ where: { id } });
    if (!existing) { res.status(404).json({ error: "Data tidak ditemukan." }); return; }
    try {
      const updated = await model.update({ where: { id }, data, ...(config.include ? { include: config.include } : {}) });
      await recordAuditLog({ userId: req.user!.id, action: `UPDATE_${moduleName.toUpperCase()}`, entity: moduleName, entityId: id, details: { code: String(updated.code ?? "") }, ipAddress: req.ip });
      res.json({ data: updated });
    } catch (error) {
      if ((error as { code?: string }).code === "P2002") { res.status(409).json({ error: "Kode atau email sudah digunakan." }); return; }
      throw error;
    }
  }));

  bimbelRouter.delete(`${prefix}/:id`, requirePermission(`${config.permission}.delete`), asyncHandler(async (req: AuthenticatedRequest, res) => {
    const id = String(req.params.id);
    const existing = await model.findUnique({ where: { id } });
    if (!existing) { res.status(404).json({ error: "Data tidak ditemukan." }); return; }
    try {
      await model.delete({ where: { id } });
      await recordAuditLog({ userId: req.user!.id, action: `DELETE_${moduleName.toUpperCase()}`, entity: moduleName, entityId: id, details: { code: String(existing.code ?? "") }, ipAddress: req.ip });
      res.json({ message: "Data berhasil dihapus." });
    } catch (error) {
      if ((error as { code?: string }).code === "P2003" || (error as { code?: string }).code === "P2014") { res.status(409).json({ error: "Data masih digunakan oleh relasi lain dan tidak dapat dihapus." }); return; }
      throw error;
    }
  }));
}
