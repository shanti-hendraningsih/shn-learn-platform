import { Router } from "express";
import type { Prisma } from "@prisma/client";
import { dataItemSchema } from "@app/shared";
import { prisma } from "../lib/prisma";
import { recordAuditLog } from "../lib/audit";
import {
  requirePermission,
  type AuthenticatedRequest,
} from "../middleware/auth";
import { asyncHandler } from "../utils/async-handler";

export const itemsRouter = Router();

itemsRouter.get(
  "/",
  requirePermission("data.read"),
  asyncHandler(async (req, res) => {
    const search = String(req.query.search ?? "").trim();
    const category = String(req.query.category ?? "").trim();
    const status = String(req.query.status ?? "").trim();
    const sortBy = String(req.query.sortBy ?? "createdAt");
    const sortDir = req.query.sortDir === "asc" ? "asc" : "desc";
    const page = Math.max(1, Number(req.query.page ?? 1));
    const pageSize = Math.min(100, Math.max(1, Number(req.query.pageSize ?? 10)));

    const where: Prisma.DataItemWhereInput = {};
    if (search) {
      where.OR = [
        { code: { contains: search, mode: "insensitive" } },
        { name: { contains: search, mode: "insensitive" } },
        { category: { contains: search, mode: "insensitive" } },
      ];
    }
    if (category) {
      where.category = category;
    }
    if (status && ["DRAFT", "ACTIVE", "ARCHIVED"].includes(status)) {
      where.status = status as "DRAFT" | "ACTIVE" | "ARCHIVED";
    }

    const allowedSortFields = new Set([
      "code",
      "name",
      "category",
      "status",
      "priority",
      "amount",
      "createdAt",
    ]);
    const orderByField = allowedSortFields.has(sortBy) ? sortBy : "createdAt";

    const [total, items, categories] = await Promise.all([
      prisma.dataItem.count({ where }),
      prisma.dataItem.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { [orderByField]: sortDir },
        include: {
          createdBy: {
            select: { id: true, name: true, email: true },
          },
        },
      }),
      prisma.dataItem.findMany({
        distinct: ["category"],
        select: { category: true },
        orderBy: { category: "asc" },
      }),
    ]);

    res.json({
      data: items,
      categories: categories.map((c) => c.category),
      meta: {
        total,
        page,
        pageSize,
        totalPages: Math.max(1, Math.ceil(total / pageSize)),
      },
    });
  })
);

itemsRouter.post(
  "/",
  requirePermission("data.create"),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const parsed = dataItemSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.errors[0]?.message ?? "Data tidak valid",
      });
      return;
    }

    const { code, name, category, status, priority, amount, description } =
      parsed.data;
    const normalizedCode = code.toUpperCase().trim();

    const existing = await prisma.dataItem.findUnique({
      where: { code: normalizedCode },
    });
    if (existing) {
      res.status(409).json({
        error: `Kode "${normalizedCode}" sudah digunakan.`,
      });
      return;
    }

    const created = await prisma.dataItem.create({
      data: {
        code: normalizedCode,
        name,
        category,
        status,
        priority,
        amount,
        description: description ?? null,
        createdById: req.user!.id,
      },
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
      },
    });

    await recordAuditLog({
      userId: req.user!.id,
      action: "CREATE_DATA_ITEM",
      entity: "DataItem",
      entityId: created.id,
      details: { code: created.code, name: created.name },
      ipAddress: req.ip,
    });

    res.status(201).json({ data: created });
  })
);

itemsRouter.post(
  "/import",
  requirePermission("data.create"),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const rawItems = Array.isArray(req.body?.items) ? req.body.items : null;
    if (!rawItems || rawItems.length === 0) {
      res.status(400).json({ error: "Data import tidak boleh kosong." });
      return;
    }
    if (rawItems.length > 500) {
      res.status(400).json({ error: "Maksimal 500 baris per import." });
      return;
    }

    const validRows: Array<{
      code: string;
      name: string;
      category: string;
      status: "DRAFT" | "ACTIVE" | "ARCHIVED";
      priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
      amount: number;
      description: string | null;
      createdById: string;
    }> = [];
    const skipped: Array<{ row: number; code?: string; reason: string }> = [];
    const seenCodes = new Set<string>();

    rawItems.forEach((item: unknown, index: number) => {
      const parsed = dataItemSchema.safeParse(item);
      if (!parsed.success) {
        skipped.push({
          row: index + 1,
          reason: parsed.error.errors[0]?.message ?? "Data tidak valid",
        });
        return;
      }
      const normalizedCode = parsed.data.code.toUpperCase().trim();
      if (seenCodes.has(normalizedCode)) {
        skipped.push({
          row: index + 1,
          code: normalizedCode,
          reason: "Kode duplikat dalam file CSV",
        });
        return;
      }
      seenCodes.add(normalizedCode);
      validRows.push({
        code: normalizedCode,
        name: parsed.data.name,
        category: parsed.data.category,
        status: parsed.data.status,
        priority: parsed.data.priority,
        amount: parsed.data.amount,
        description: parsed.data.description ?? null,
        createdById: req.user!.id,
      });
    });

    const existingItems = validRows.length
      ? await prisma.dataItem.findMany({
          where: { code: { in: validRows.map((r) => r.code) } },
          select: { code: true },
        })
      : [];
    const existingCodes = new Set(existingItems.map((e) => e.code));

    const toInsert = validRows.filter((row, idx) => {
      if (existingCodes.has(row.code)) {
        skipped.push({
          row: idx + 1,
          code: row.code,
          reason: "Kode sudah terdaftar di database",
        });
        return false;
      }
      return true;
    });

    if (toInsert.length > 0) {
      await prisma.dataItem.createMany({ data: toInsert });
      await recordAuditLog({
        userId: req.user!.id,
        action: "IMPORT",
        entity: "DataItem",
        details: `Import CSV: ${toInsert.length} berhasil, ${skipped.length} dilewati`,
        ipAddress: req.ip,
      });
    }

    res.status(201).json({
      imported: toInsert.length,
      skipped,
      message: `${toInsert.length} data berhasil diimpor.`,
    });
  })
);

itemsRouter.delete(
  "/",
  requirePermission("data.delete"),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const ids = Array.isArray(req.body?.ids) ? (req.body.ids as string[]) : [];
    if (ids.length === 0) {
      res.status(400).json({
        error: "Pilih minimal satu data untuk dihapus.",
      });
      return;
    }

    const result = await prisma.dataItem.deleteMany({
      where: { id: { in: ids } },
    });

    await recordAuditLog({
      userId: req.user!.id,
      action: "BULK_DELETE_DATA_ITEM",
      entity: "DataItem",
      details: { count: result.count, ids },
      ipAddress: req.ip,
    });

    res.json({
      message: `${result.count} data berhasil dihapus.`,
      count: result.count,
    });
  })
);

itemsRouter.patch(
  "/:id",
  requirePermission("data.update"),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const id = String(req.params.id);
    const parsed = dataItemSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.errors[0]?.message ?? "Data tidak valid",
      });
      return;
    }

    const existing = await prisma.dataItem.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: "Data tidak ditemukan." });
      return;
    }

    const normalizedCode = parsed.data.code.toUpperCase().trim();
    if (normalizedCode !== existing.code) {
      const codeTaken = await prisma.dataItem.findUnique({
        where: { code: normalizedCode },
      });
      if (codeTaken) {
        res.status(409).json({
          error: `Kode "${normalizedCode}" sudah digunakan.`,
        });
        return;
      }
    }

    const updated = await prisma.dataItem.update({
      where: { id },
      data: {
        code: normalizedCode,
        name: parsed.data.name,
        category: parsed.data.category,
        status: parsed.data.status,
        priority: parsed.data.priority,
        amount: parsed.data.amount,
        description: parsed.data.description ?? null,
      },
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
      },
    });

    await recordAuditLog({
      userId: req.user!.id,
      action: "UPDATE_DATA_ITEM",
      entity: "DataItem",
      entityId: updated.id,
      details: { code: updated.code, name: updated.name },
      ipAddress: req.ip,
    });

    res.json({ data: updated });
  })
);

itemsRouter.delete(
  "/:id",
  requirePermission("data.delete"),
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const id = String(req.params.id);

    const existing = await prisma.dataItem.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ error: "Data tidak ditemukan." });
      return;
    }

    await prisma.dataItem.delete({ where: { id } });

    await recordAuditLog({
      userId: req.user!.id,
      action: "DELETE_DATA_ITEM",
      entity: "DataItem",
      entityId: id,
      details: { code: existing.code, name: existing.name },
      ipAddress: req.ip,
    });

    res.json({ message: "Data berhasil dihapus." });
  })
);
