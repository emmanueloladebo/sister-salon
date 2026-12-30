import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { deleteDiscountCode, listDiscountCodes, saveDiscountCode } from "@/lib/db";

export async function GET() {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const codes = await listDiscountCodes();
  return NextResponse.json({ discountCodes: codes });
}

export async function POST(req: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as {
    id?: string;
    code: string;
    type: "percent" | "fixed";
    value: number;
    active?: boolean;
    max_uses?: number | null;
  };
  if (!body.code?.trim()) {
    return NextResponse.json({ error: "Code is required." }, { status: 400 });
  }
  const saved = await saveDiscountCode({
    id: body.id,
    code: body.code.trim().toUpperCase(),
    type: body.type === "fixed" ? "fixed" : "percent",
    value: Math.max(1, Math.round(Number(body.value) || 0)),
    active: body.active !== false,
    max_uses:
      body.max_uses === null || body.max_uses === undefined
        ? null
        : Math.max(1, Math.round(Number(body.max_uses))),
  });
  return NextResponse.json({ discountCode: saved });
}

export async function DELETE(req: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await deleteDiscountCode(id);
  return NextResponse.json({ ok: true });
}
