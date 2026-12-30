import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { markMessageRead } from "@/lib/db";

export async function PATCH(req: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as { id: string; read?: boolean };
  if (!body.id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await markMessageRead(body.id, body.read !== false);
  return NextResponse.json({ ok: true });
}
