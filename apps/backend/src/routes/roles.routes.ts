import { Router } from "express";
import { roleSchema } from "@app/shared";
import { prisma } from "../lib/prisma";
import { recordAuditLog } from "../lib/audit";
import {
  requirePermission,
  type AuthenticatedRequest,
} from "../middleware/auth";
import { asyncHandler } from "../utils/async-handler";
import { slugify } from "../utils/slugify";

export const rolesRouter = Router();

rolesRouter.get(
  "/",
  requirePermission("roles.read"),
  asyncHandler(async (_req, res) => {
    const roles = await prisma.role.findMany({
      orderBy: [{ isSystem: "desc" }, { createdAt: "asc" }],
      include: {
        permissions: {
          include: { permission: true },
        },
        _count: {
          select: { users: true },
        },
      },
    });

    const formatted = roles.map((role) => ({
      id: role.id,
      name: role.name,
      slug: role.slug,
      description: role.description,
      isSystem: role.isSystem,
      userCount: role._count.users,
      permissionIds: role.permissions.map((rp) => rp.permissionId),
      permissionKeys: role.permissions.map((rp) => rp.permission.key),
      createdAt: role.createdAt,
    }));

    res.json({ data: formatted });
  })
);

rolesRouter.post(
  "/",
  requirePermission("roles.manage"),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const parsed = roleSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.errors[0]?.message ?? "Data role tidak valid",
      });
      return;
    }

    const { name, description, permissionIds } = parsed.data;
    const slug = slugify(name);

    const existing = await prisma.role.findFirst({
      where: { OR: [{ name }, { slug }] },
    });
    if (existing) {
      res.status(409).json({ error: "Nama role sudah digunakan." });
      return;
    }

    const created = await prisma.role.create({
      data: {
        name,
        slug,
        description: description ?? null,
        isSystem: false,
        permissions: {
          create: permissionIds.map((permissionId) => ({ permissionId })),
        },
      },
      include: {
        permissions: { include: { permission: true } },
      },
    });

    await recordAuditLog({
      userId: req.user!.id,
      action: "CREATE_ROLE",
      entity: "Role",
      entityId: created.id,
      details: { name: created.name, permissionCount: permissionIds.length },
      ipAddress: req.ip,
    });

    res.status(201).json({ data: created });
  })
);

rolesRouter.patch(
  "/:id",
  requirePermission("roles.manage"),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const id = String(req.params.id);
    const parsed = roleSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.errors[0]?.message ?? "Data role tidak valid",
      });
      return;
    }

    const existing = await prisma.role.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: "Role tidak ditemukan." });
      return;
    }

    const { name, description, permissionIds } = parsed.data;

    await prisma.$transaction([
      prisma.role.update({
        where: { id },
        data: {
          name: existing.isSystem ? existing.name : name,
          description: description ?? null,
        },
      }),
      prisma.rolePermission.deleteMany({ where: { roleId: id } }),
      ...(permissionIds.length > 0
        ? [
            prisma.rolePermission.createMany({
              data: permissionIds.map((permissionId) => ({
                roleId: id,
                permissionId,
              })),
            }),
          ]
        : []),
    ]);

    await recordAuditLog({
      userId: req.user!.id,
      action: "UPDATE_ROLE",
      entity: "Role",
      entityId: id,
      details: { name: existing.name, permissionCount: permissionIds.length },
      ipAddress: req.ip,
    });

    res.json({ message: "Role dan permission berhasil diperbarui." });
  })
);

rolesRouter.delete(
  "/:id",
  requirePermission("roles.manage"),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const id = String(req.params.id);

    const existing = await prisma.role.findUnique({
      where: { id },
      include: { _count: { select: { users: true } } },
    });

    if (!existing) {
      res.status(404).json({ error: "Role tidak ditemukan." });
      return;
    }
    if (existing.isSystem) {
      res.status(400).json({
        error: "Role sistem bawaan tidak boleh dihapus.",
      });
      return;
    }
    if (existing._count.users > 0) {
      res.status(400).json({
        error: `Role masih digunakan oleh ${existing._count.users} pengguna. Pindahkan pengguna terlebih dahulu.`,
      });
      return;
    }

    await prisma.role.delete({ where: { id } });

    await recordAuditLog({
      userId: req.user!.id,
      action: "DELETE_ROLE",
      entity: "Role",
      entityId: id,
      details: { name: existing.name },
      ipAddress: req.ip,
    });

    res.json({ message: "Role berhasil dihapus." });
  })
);
