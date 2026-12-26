import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";

interface AuditLogInput {
  userId?: string | null;
  action: string;
  entity: string;
  entityId?: string | null;
  details?: Prisma.InputJsonValue;
  ipAddress?: string | null;
}

export async function recordAuditLog(input: AuditLogInput): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId: input.userId ?? null,
        action: input.action,
        entity: input.entity,
        entityId: input.entityId ?? null,
        details: input.details,
        ipAddress: input.ipAddress ?? null,
      },
    });
  } catch (error) {
    console.error("Failed to record audit log:", error);
  }
}
