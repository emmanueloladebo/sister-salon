import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  deleteCafeCategory,
  deleteCafeItem,
  saveCafeCategory,
  saveCafeItem,
} from "@/lib/db";

export async function POST(req: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as {
    kind: "category" | "item";
    id?: string;
    name?: string;
    category_id?: string;
    description?: string;
    price_kobo?: number | null;
    available?: boolean;
    sort_order?: number;
  };

  if (body.kind === "category") {
    if (!body.name?.trim()) {
      return NextResponse.json({ error: "Category name is required." }, { status: 400 });
    }
    const cat = await saveCafeCategory({
      id: body.id,
      name: body.name.trim(),
      sort_order: Number(body.sort_order) || 0,
    });
    return NextResponse.json({ category: cat });
  }

  if (!body.name?.trim() || !body.category_id) {
    return NextResponse.json(
      { error: "Item name and category are required." },
      { status: 400 }
    );
  }
  const item = await saveCafeItem({
    id: body.id,
    category_id: body.category_id,
    name: body.name.trim(),
    description: (body.description || "").trim(),
    price_kobo:
      body.price_kobo === null || body.price_kobo === undefined
        ? null
        : Math.max(0, Math.round(Number(body.price_kobo))),
    available: body.available !== false,
    sort_order: Number(body.sort_order) || 0,
  });
  return NextResponse.json({ item });
}

export async function DELETE(req: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const params = new URL(req.url).searchParams;
  const categoryId = params.get("categoryId");
  const itemId = params.get("itemId");
  if (categoryId) {
    await deleteCafeCategory(categoryId);
    return NextResponse.json({ ok: true });
  }
  if (itemId) {
    await deleteCafeItem(itemId);
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "Missing id" }, { status: 400 });
}
