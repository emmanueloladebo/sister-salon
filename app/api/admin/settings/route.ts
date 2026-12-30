import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { updateSettings } from "@/lib/db";
import type { SiteSettings } from "@/lib/types";

export async function PATCH(req: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const patch = (await req.json()) as Partial<SiteSettings>;

  // Enforce minimum 50% retention payment and disable pay-at-salon
  const sanitized: Partial<SiteSettings> = {
    ...patch,
    payAtSalonEnabled: false,
    depositMode: "percent",
  };
  if (patch.depositPercent !== undefined) {
    const pct = Number(patch.depositPercent);
    if (!Number.isFinite(pct) || pct < 50 || pct > 100) {
      return NextResponse.json(
        { error: "Retention payment percentage must be between 50% and 100%." },
        { status: 400 }
      );
    }
    sanitized.depositPercent = Math.round(pct);
  }

  const settings = await updateSettings(sanitized);
  return NextResponse.json({ settings });
}
