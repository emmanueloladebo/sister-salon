import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { updateSettings } from "@/lib/db";
import type { SiteSettings } from "@/lib/types";

export async function PATCH(req: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const patch = (await req.json()) as Partial<SiteSettings>;
  const settings = await updateSettings(patch);
  return NextResponse.json({ settings });
}
