import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  checkLoginRateLimit,
  clearFailedLogins,
  createAdminSessionToken,
  getAdminCookieOptions,
  isAdminConfigured,
  recordFailedLogin,
  verifyAdminPassword,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  const limit = checkLoginRateLimit(ip);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Too many attempts. Try again in ${Math.ceil(limit.retryAfterSec / 60)} min.` },
      { status: 429 }
    );
  }

  if (!isAdminConfigured()) {
    return NextResponse.json(
      { error: "ADMIN_PASSWORD is not set in environment variables yet." },
      { status: 503 }
    );
  }

  const body = (await req.json().catch(() => ({}))) as {
    email?: string;
    password?: string;
  };
  const password = body.password || "";
  const email = (body.email || process.env.ADMIN_EMAIL || "owner@thesalonsisters.ng").trim();

  if (!verifyAdminPassword(password)) {
    recordFailedLogin(ip);
    return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
  }

  clearFailedLogins(ip);
  const token = createAdminSessionToken(email);
  const res = NextResponse.json({ ok: true, email });
  res.cookies.set(ADMIN_COOKIE_NAME, token, getAdminCookieOptions());
  return res;
}
