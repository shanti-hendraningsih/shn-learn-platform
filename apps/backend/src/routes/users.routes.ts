import { Router } from "express";
import bcrypt from "bcryptjs";
import type { Prisma } from "@prisma/client";
import { createUserSchema, updateUserSchema } from "@app/shared";
import { prisma } from "../lib/prisma";
import { recordAuditLog } from "../lib/audit";
import {
  requirePermission,
  type AuthenticatedRequest,
} from "../middleware/auth";
import { asyncHandler } from "../utils/async-handler";

export const usersRouter = Router();

usersRouter.get(
  "/",
  requirePermission("users.read"),
  asyncHandler(async (req, res) => {
    const search = String(req.query.search ?? "").trim();
    const status = String(req.query.status ?? "").trim();
    const roleId = String(req.query.roleId ?? "").trim();
    const page = Math.max(1, Number(req.query.page ?? 1));
    const pageSize = Math.min(50, Math.max(1, Number(req.query.pageSize ?? 10)));

    const where: Prisma.UserWhereInput = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ];
    }
    if (status && ["ACTIVE", "INACTIVE", "SUSPENDED"].includes(status)) {
      where.status = status as "ACTIVE" | "INACTIVE" | "SUSPENDED";
    }
    if (roleId) {
      where.roleId = roleId;
    }

    const [total, users] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          email: true,
          avatarUrl: true,
          status: true,
          lastLoginAt: true,
          createdAt: true,
          roleId: true,
          role: {
            select: { id: true, name: true, slug: true },
          },
        },
      }),
    ]);

    res.json({
      data: users,
      meta: {
        total,
        page,
        pageSize,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
    });
  })
);

usersRouter.post(
  "/",
  requirePermission("users.create"),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const parsed = createUserSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.errors[0]?.message ?? "Data pengguna tidak valid",
      });
      return;
    }

    const { name, email, password, roleId, status } = parsed.data;
    const normalizedEmail = email.toLowerCase();

    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });
    if (existing) {
      res.status(409).json({ error: "Email sudah digunakan pengguna lain." });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await prisma.user.create({
      data: {
        name,
        email: normalizedEmail,
        passwordHash,
        roleId,
        status,
      },
      select: {
        id: true,
        name: true,
        email: true,
        status: true,
        createdAt: true,
        role: { select: { id: true, name: true, slug: true } },
      },
    });

    await recordAuditLog({
      userId: req.user!.id,
      action: "CREATE_USER",
      entity: "User",
      entityId: created.id,
      details: { email: created.email, role: created.role.name },
      ipAddress: req.ip,
    });

    res.status(201).json({ data: created });
  })
);

usersRouter.patch(
  "/:id",
  requirePermission("users.update"),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const id = String(req.params.id);
    const parsed = updateUserSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.errors[0]?.message ?? "Data tidak valid",
      });
      return;
    }

    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: "Pengguna tidak ditemukan." });
      return;
    }

    const { name, email, password, roleId, status } = parsed.data;

    if (id === req.user!.id && status && status !== "ACTIVE") {
      res.status(400).json({
        error: "Anda tidak dapat menonaktifkan akun sendiri.",
      });
      return;
    }

    if (email && email.toLowerCase() !== existing.email) {
      const emailTaken = await prisma.user.findUnique({
        where: { email: email.toLowerCase() },
      });
      if (emailTaken) {
        res.status(409).json({ error: "Email sudah digunakan pengguna lain." });
        return;
      }
    }

    const updateData: {
      name?: string;
      email?: string;
      passwordHash?: string;
      roleId?: string;
      status?: "ACTIVE" | "INACTIVE" | "SUSPENDED";
    } = {};

    if (name) updateData.name = name;
    if (email) updateData.email = email.toLowerCase();
    if (roleId) updateData.roleId = roleId;
    if (status) updateData.status = status;
    if (password && password.trim().length > 0) {
      updateData.passwordHash = await bcrypt.hash(password, 10);
    }

    const updated = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        status: true,
        role: { select: { id: true, name: true, slug: true } },
      },
    });

    await recordAuditLog({
      userId: req.user!.id,
      action: "UPDATE_USER",
      entity: "User",
      entityId: updated.id,
      details: {
        email: updated.email,
        status: updated.status,
        role: updated.role.name,
      },
      ipAddress: req.ip,
    });

    res.json({ data: updated });
  })
);

usersRouter.delete(
  "/:id",
  requirePermission("users.delete"),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const id = String(req.params.id);

    if (id === req.user!.id) {
      res.status(400).json({
        error: "Anda tidak dapat menghapus akun Anda sendiri.",
      });
      return;
    }

    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: "Pengguna tidak ditemukan." });
      return;
    }

    await prisma.user.delete({ where: { id } });

    await recordAuditLog({
      userId: req.user!.id,
      action: "DELETE_USER",
      entity: "User",
      entityId: id,
      details: { email: existing.email },
      ipAddress: req.ip,
    });

    res.json({ message: "Pengguna berhasil dihapus." });
  })
);
