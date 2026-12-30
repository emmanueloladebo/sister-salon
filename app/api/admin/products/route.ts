import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { deleteProduct, saveProduct } from "@/lib/db";
import { slugify } from "@/lib/format";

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
      price_kobo: number;
      image_urls?: string[];
      active?: boolean;
      stock?: number | null;
      variants?: Array<{
        name: string;
        price_kobo: number;
        stock: number | null;
        active: boolean;
      }>;
    };
    if (!body.name?.trim()) {
      return NextResponse.json({ error: "Product name is required." }, { status: 400 });
    }
    const saved = await saveProduct({
      id: body.id,
      slug: slugify(body.name),
      name: body.name.trim(),
      category: (body.category || "Extensions").trim(),
      description: (body.description || "").trim(),
      price_kobo: Math.max(0, Math.round(Number(body.price_kobo) || 0)),
      image_urls: Array.isArray(body.image_urls) ? body.image_urls.filter(Boolean) : [],
      active: body.active !== false,
      stock:
        body.stock === null || body.stock === undefined
          ? null
          : Math.max(0, Math.round(Number(body.stock))),
      variants: body.variants?.map((v) => ({
        id: "",
        product_id: body.id || "",
        name: v.name,
        price_kobo: Math.max(0, Math.round(Number(v.price_kobo) || 0)),
        stock: v.stock === null || v.stock === undefined ? null : Math.max(0, Number(v.stock)),
        active: v.active !== false,
      })),
    });
    return NextResponse.json({ product: saved });
  } catch (err) {
    console.error("[admin/products]", err);
    return NextResponse.json({ error: "Could not save product." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await deleteProduct(id);
  return NextResponse.json({ ok: true });
}
