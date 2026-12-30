import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { deleteService, saveService } from "@/lib/db";
import { slugify } from "@/lib/format";
import type { ServiceDepositType } from "@/lib/types";

export async function POST(req: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as {
      id?: string;
      name: string;
      category: string;
      description?: string;
      duration_minutes: number;
      price_kobo: number | null;
      deposit_type?: ServiceDepositType;
      deposit_value?: number;
      buffer_minutes?: number | null;
      image_url?: string | null;
      active?: boolean;
      sort_order?: number;
    };
    if (!body.name?.trim()) {
      return NextResponse.json({ error: "Service name is required." }, { status: 400 });
    }
    const saved = await saveService({
      id: body.id,
      slug: slugify(body.name),
      name: body.name.trim(),
      category: (body.category || body.name).trim(),
      description: (body.description || "").trim(),
      duration_minutes: Math.max(15, Number(body.duration_minutes) || 60),
      price_kobo:
        body.price_kobo === null || body.price_kobo === undefined
          ? null
          : Math.max(0, Math.round(Number(body.price_kobo))),
      deposit_type: body.deposit_type || "default",
      deposit_value: Math.max(0, Math.round(Number(body.deposit_value) || 0)),
      buffer_minutes:
        body.buffer_minutes === null || body.buffer_minutes === undefined
          ? null
          : Math.max(0, Math.round(Number(body.buffer_minutes))),
      image_url: body.image_url || null,
      active: body.active !== false,
      sort_order: Number(body.sort_order) || 0,
    });
    return NextResponse.json({ service: saved });
  } catch (err) {
    console.error("[admin/services]", err);
    return NextResponse.json({ error: "Could not save service." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await deleteService(id);
  return NextResponse.json({ ok: true });
}
