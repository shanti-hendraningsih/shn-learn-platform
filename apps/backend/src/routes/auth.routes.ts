import { Router } from "express";
import bcrypt from "bcryptjs";
import { loginSchema, registerSchema } from "@app/shared";
import { prisma } from "../lib/prisma";
import { signAccessToken } from "../lib/jwt";
import { recordAuditLog } from "../lib/audit";
import { getSettingValue } from "../lib/settings";
import {
  optionalAuth,
  requireAuth,
  type AuthenticatedRequest,
} from "../middleware/auth";
import { asyncHandler } from "../utils/async-handler";

export const authRouter = Router();

authRouter.post(
  "/login",
  asyncHandler(async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.errors[0]?.message ?? "Input tidak valid",
      });
      return;
    }

    const { email, password } = parsed.data;
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: {
        role: {
          include: {
            permissions: {
              include: { permission: true },
            },
          },
        },
      },
    });

    if (!user) {
      res.status(401).json({ error: "Email atau password salah." });
      return;
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      res.status(401).json({ error: "Email atau password salah." });
      return;
    }

    if (user.status !== "ACTIVE") {
      res.status(403).json({
        error: `Akun Anda berstatus ${user.status}. Hubungi administrator.`,
      });
      return;
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const token = await signAccessToken({
      userId: user.id,
      email: user.email,
      roleSlug: user.role.slug,
    });

    await recordAuditLog({
      userId: user.id,
      action: "AUTH_LOGIN",
      entity: "User",
      entityId: user.id,
      details: { email: user.email },
      ipAddress: req.ip,
    });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl,
        status: user.status,
        role: {
          id: user.role.id,
          name: user.role.name,
          slug: user.role.slug,
          isSystem: user.role.isSystem,
        },
        permissions: user.role.permissions.map((rp) => rp.permission.key),
      },
    });
  })
);

authRouter.post(
  "/register",
  asyncHandler(async (req, res) => {
    const allowRegistration = await getSettingValue("allow_registration", "true");
    if (allowRegistration !== "true") {
      res.status(403).json({
        error: "Registrasi pengguna baru sedang dinonaktifkan oleh admin.",
      });
      return;
    }

    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.errors[0]?.message ?? "Input tidak valid",
      });
      return;
    }

    const { name, email, password } = parsed.data;
    const normalizedEmail = email.toLowerCase();

    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });
    if (existing) {
      res.status(409).json({ error: "Email sudah terdaftar." });
      return;
    }

    const defaultRoleSlug = await getSettingValue("default_role_slug", "staff");
    const role =
      (await prisma.role.findUnique({ where: { slug: defaultRoleSlug } })) ??
      (await prisma.role.findFirst({ orderBy: { createdAt: "asc" } }));

    if (!role) {
      res.status(500).json({
        error: "Role default belum tersedia. Jalankan seed database terlebih dahulu.",
      });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        name,
        email: normalizedEmail,
        passwordHash,
        roleId: role.id,
        status: "ACTIVE",
      },
      include: {
        role: {
          include: {
            permissions: {
              include: { permission: true },
            },
          },
        },
      },
    });

    const token = await signAccessToken({
      userId: user.id,
      email: user.email,
      roleSlug: user.role.slug,
    });

    await recordAuditLog({
      userId: user.id,
      action: "AUTH_REGISTER",
      entity: "User",
      entityId: user.id,
      details: { email: user.email, role: user.role.slug },
      ipAddress: req.ip,
    });

    res.status(201).json({
      message: "Registrasi berhasil.",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatarUrl: user.avatarUrl,
        status: user.status,
        role: {
          id: user.role.id,
          name: user.role.name,
          slug: user.role.slug,
          isSystem: user.role.isSystem,
        },
        permissions: user.role.permissions.map((rp) => rp.permission.key),
      },
    });
  })
);

authRouter.post(
  "/logout",
  optionalAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    if (req.user) {
      await recordAuditLog({
        userId: req.user.id,
        action: "AUTH_LOGOUT",
        entity: "User",
        entityId: req.user.id,
        ipAddress: req.ip,
      });
    }
    res.json({ message: "Berhasil logout." });
  })
);

authRouter.get(
  "/me",
  requireAuth,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    res.json({ user: req.user });
  })
);
