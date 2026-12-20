import { NextResponse } from "next/server";
import { getAuthenticatedSession } from "@/lib/auth";

export async function GET() {
  try {
    const auth = await getAuthenticatedSession();
    if (!auth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json({ user: auth.user });
  } catch {
    return NextResponse.json(
      { error: "Authentication check failed" },
      { status: 500 }
    );
  }
}
