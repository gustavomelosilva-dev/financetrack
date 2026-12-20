import { NextResponse } from "next/server";
import { recordAuditLog } from "@/lib/audit";
import {
  createSession,
  setSessionCookie,
  verifyDummyPassword,
  verifyPassword,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  const ip = getClientIp(request);

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid email or password format." },
      { status: 400 }
    );
  }

  const { email, password } = parsed.data;
  const rate = checkRateLimit(`login:${ip}:${email}`, 10, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        passwordHash: true,
      },
    });

    if (!user) {
      // Constant-time mitigation against user enumeration
      await verifyDummyPassword(password);
      await recordAuditLog({
        action: "AUTH_LOGIN_FAILED",
        entityType: "SESSION",
        metadata: { reason: "unknown_user" },
        ipAddress: ip,
      });
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const isValid = await verifyPassword(user.passwordHash, password);
    if (!isValid) {
      await recordAuditLog({
        userId: user.id,
        action: "AUTH_LOGIN_FAILED",
        entityType: "SESSION",
        metadata: { reason: "invalid_password" },
        ipAddress: ip,
      });
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const userAgent = request.headers.get("user-agent") ?? undefined;
    const session = await createSession(user.id, ip, userAgent);
    await setSessionCookie(session.token, session.expiresAt);

    await recordAuditLog({
      userId: user.id,
      action: "AUTH_LOGIN_SUCCESS",
      entityType: "SESSION",
      ipAddress: ip,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to complete login." },
      { status: 500 }
    );
  }
}
