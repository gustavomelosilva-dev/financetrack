import { NextResponse } from "next/server";
import { recordAuditLog } from "@/lib/audit";
import { getAuthenticatedSession } from "@/lib/auth";
import { toClientTransaction, toUtcDate } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import { getClientIp } from "@/lib/rate-limit";
import { updateTransactionSchema } from "@/lib/schemas";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  const auth = await getAuthenticatedSession();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id || id.length > 64) {
    return NextResponse.json(
      { error: "Invalid transaction identifier" },
      { status: 400 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = updateTransactionSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid update data" },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const ip = getClientIp(request);

  try {
    // Anti-IDOR: verify record belongs to authenticated user
    const existing = await prisma.transaction.findFirst({
      where: { id, userId: auth.user.id },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Transaction not found" },
        { status: 404 }
      );
    }

    const updated = await prisma.transaction.update({
      where: { id: existing.id },
      data: {
        ...(data.description !== undefined && { description: data.description }),
        ...(data.type !== undefined && { type: data.type }),
        ...(data.amountCents !== undefined && { amountCents: data.amountCents }),
        ...(data.currency !== undefined && { currency: data.currency }),
        ...(data.category !== undefined && { category: data.category }),
        ...(data.method !== undefined && { method: data.method }),
        ...(data.date !== undefined && { date: toUtcDate(data.date) }),
      },
    });

    await recordAuditLog({
      userId: auth.user.id,
      action: "TRANSACTION_UPDATE",
      entityType: "TRANSACTION",
      entityId: updated.id,
      metadata: {
        type: updated.type,
        category: updated.category,
      },
      ipAddress: ip,
    });

    return NextResponse.json({ transaction: toClientTransaction(updated) });
  } catch {
    return NextResponse.json(
      { error: "Failed to update transaction" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  const auth = await getAuthenticatedSession();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!id || id.length > 64) {
    return NextResponse.json(
      { error: "Invalid transaction identifier" },
      { status: 400 }
    );
  }

  const ip = getClientIp(request);

  try {
    // Anti-IDOR: delete only if id + userId match
    const deleted = await prisma.transaction.deleteMany({
      where: { id, userId: auth.user.id },
    });

    if (deleted.count === 0) {
      return NextResponse.json(
        { error: "Transaction not found" },
        { status: 404 }
      );
    }

    await recordAuditLog({
      userId: auth.user.id,
      action: "TRANSACTION_DELETE",
      entityType: "TRANSACTION",
      entityId: id,
      ipAddress: ip,
    });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete transaction" },
      { status: 500 }
    );
  }
}
