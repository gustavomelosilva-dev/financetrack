import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

interface AuditInput {
  userId?: string | null;
  action: string;
  entityType: "USER" | "SESSION" | "TRANSACTION";
  entityId?: string | null;
  metadata?: Prisma.InputJsonValue;
  ipAddress?: string | null;
}

export async function recordAuditLog({
  userId = null,
  action,
  entityType,
  entityId = null,
  metadata,
  ipAddress = null,
}: AuditInput): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        action: action.slice(0, 64),
        entityType,
        entityId: entityId ? entityId.slice(0, 64) : null,
        metadata: metadata ?? undefined,
        ipAddress: ipAddress ? ipAddress.slice(0, 64) : null,
      },
    });
  } catch {
    // Audit logging should never crash a primary request
  }
}
