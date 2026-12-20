import { NextResponse } from "next/server";
import { getSeedTransactionsForDb } from "@/data/seed";
import { recordAuditLog } from "@/lib/audit";
import { getAuthenticatedSession } from "@/lib/auth";
import { toClientTransaction } from "@/lib/mappers";
import { prisma } from "@/lib/prisma";
import { getClientIp } from "@/lib/rate-limit";
import { demoActionSchema } from "@/lib/schemas";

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

  const parsed = demoActionSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  const { action } = parsed.data;
  const ip = getClientIp(request);

  try {
    if (action === "clear") {
      await prisma.transaction.deleteMany({
        where: { userId: auth.user.id },
      });

      await recordAuditLog({
        userId: auth.user.id,
        action: "DEMO_CLEAR",
        entityType: "TRANSACTION",
        ipAddress: ip,
      });

      return NextResponse.json({ transactions: [] });
    }

    const seedRows = getSeedTransactionsForDb();
    await prisma.$transaction([
      prisma.transaction.deleteMany({ where: { userId: auth.user.id } }),
      prisma.transaction.createMany({
        data: seedRows.map((row) => ({
          ...row,
          userId: auth.user.id,
        })),
      }),
    ]);

    const rows = await prisma.transaction.findMany({
      where: { userId: auth.user.id },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    });

    await recordAuditLog({
      userId: auth.user.id,
      action: "DEMO_RESTORE",
      entityType: "TRANSACTION",
      metadata: { count: rows.length },
      ipAddress: ip,
    });

    return NextResponse.json({
      transactions: rows.map(toClientTransaction),
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to process demo action" },
      { status: 500 }
    );
  }
}
