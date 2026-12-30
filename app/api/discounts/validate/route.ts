import { NextRequest, NextResponse } from "next/server";
import { findActiveDiscountCode } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { code?: string };
    const raw = (body.code || "").trim();
    if (!raw) {
      return NextResponse.json({ error: "Enter a discount code." }, { status: 400 });
    }
    const found = await findActiveDiscountCode(raw);
    if (!found) {
      return NextResponse.json(
        { error: "That discount code is invalid or expired." },
        { status: 404 }
      );
    }
    return NextResponse.json({
      code: found.code,
      type: found.type,
      value: found.value,
    });
  } catch (err) {
    console.error("[api/discounts/validate]", err);
    return NextResponse.json({ error: "Could not check code." }, { status: 500 });
  }
}
