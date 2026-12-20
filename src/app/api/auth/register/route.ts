import { NextResponse } from "next/server";
import { recordAuditLog } from "@/lib/audit";
import {
  createSession,
  hashPassword,
  setSessionCookie,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { registerSchema } from "@/lib/schemas";
import { getSeedTransactionsForDb } from "@/data/seed";

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`register:${ip}`, 10, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const { name, email, password } = parsed.data;

  try {
    const existing = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const seedRows = getSeedTransactionsForDb();

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        transactions: {
          create: seedRows,
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    const userAgent = request.headers.get("user-agent") ?? undefined;
    const session = await createSession(user.id, ip, userAgent);
    await setSessionCookie(session.token, session.expiresAt);

    await recordAuditLog({
      userId: user.id,
      action: "AUTH_REGISTER",
      entityType: "USER",
      entityId: user.id,
      metadata: { seededTransactions: seedRows.length },
      ipAddress: ip,
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to complete registration." },
      { status: 500 }
    );
  }
}
