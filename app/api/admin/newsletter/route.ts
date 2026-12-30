import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { deleteSubscriber, listSubscribers } from "@/lib/db";
import { csvEscape } from "@/lib/format";

export async function GET(req: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const format = new URL(req.url).searchParams.get("format");
  const subscribers = await listSubscribers();
  if (format === "csv") {
    const header = "Email,Source,Status,Consent At";
    const rows = subscribers.map((s) =>
      [csvEscape(s.email), csvEscape(s.source), csvEscape(s.status), csvEscape(s.consent_at)].join(",")
    );
    return new NextResponse([header, ...rows].join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="newsletter-subscribers.csv"',
      },
    });
  }
  return NextResponse.json({ subscribers });
}

export async function DELETE(req: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await deleteSubscriber(id);
  return NextResponse.json({ ok: true });
}
