import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { updateOrder } from "@/lib/db";
import type { OrderStatus } from "@/lib/types";

export async function PATCH(req: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as { id: string; status: OrderStatus };
  if (!body.id || !body.status) {
    return NextResponse.json({ error: "Missing id or status" }, { status: 400 });
  }
  const updated = await updateOrder(body.id, { status: body.status });
  return NextResponse.json({ order: updated });
}
