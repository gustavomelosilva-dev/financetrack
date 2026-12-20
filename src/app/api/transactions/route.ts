import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { recordAuditLog } from "@/lib/audit";
import { getAuthenticatedSession } from "@/lib/auth";
import { toClientTransaction, toUtcDate } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import { getClientIp } from "@/lib/rate-limit";
import { createTransactionSchema, transactionQuerySchema } from "@/lib/schemas";

export async function GET(request: Request) {
  const auth = await getAuthenticatedSession();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const parsedQuery = transactionQuerySchema.safeParse({
    type: searchParams.get("type") ?? undefined,
    category: searchParams.get("category") ?? undefined,
    search: searchParams.get("search") ?? undefined,
  });

  if (!parsedQuery.success) {
    return NextResponse.json(
      { error: "Invalid query parameters" },
      { status: 400 }
    );
  }

  const { type, category, search } = parsedQuery.data;

  const where: Prisma.TransactionWhereInput = {
    userId: auth.user.id,
  };

  if (type && type !== "all") {
    where.type = type;
  }

  if (category && category !== "all") {
    where.category = category;
  }

  if (search && search.trim().length > 0) {
    where.description = {
      contains: search.trim(),
      mode: "insensitive",
    };
  }

  try {
    const rows = await prisma.transaction.findMany({
      where,
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({
      transactions: rows.map(toClientTransaction),
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to load transactions" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await getAuthenticatedSession();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = createTransactionSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid transaction data" },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const ip = getClientIp(request);

  try {
    const created = await prisma.transaction.create({
      data: {
        userId: auth.user.id,
        description: data.description,
        type: data.type,
        amountCents: data.amountCents,
        currency: data.currency,
        category: data.category,
        method: data.method,
        date: toUtcDate(data.date),
      },
    });

    await recordAuditLog({
      userId: auth.user.id,
      action: "TRANSACTION_CREATE",
      entityType: "TRANSACTION",
      entityId: created.id,
      metadata: {
        type: created.type,
        category: created.category,
        currency: created.currency,
      },
      ipAddress: ip,
    });

    return NextResponse.json(
      { transaction: toClientTransaction(created) },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to create transaction" },
      { status: 500 }
    );
  }
}
