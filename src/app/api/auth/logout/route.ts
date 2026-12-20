import { NextResponse } from "next/server";
import { recordAuditLog } from "@/lib/audit";
import { clearSessionCookie, getAuthenticatedSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getClientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const ip = getClientIp(request);

  try {
    const auth = await getAuthenticatedSession();
    if (auth) {
      await prisma.session
        .delete({ where: { id: auth.sessionId } })
        .catch(() => {});

      await recordAuditLog({
        userId: auth.user.id,
        action: "AUTH_LOGOUT",
        entityType: "SESSION",
        entityId: auth.sessionId,
        ipAddress: ip,
      });
    }

    await clearSessionCookie();
    return NextResponse.json({ success: true });
  } catch {
    await clearSessionCookie();
    return NextResponse.json({ success: true });
  }
}
