import { NextRequest, NextResponse } from "next/server";
import { expireStaleBookingHolds, getSettings, listBookings } from "@/lib/db";
import { sendBookingReminderEmail } from "@/lib/email";

export async function GET(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization");
  if (cronSecret && auth !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const expiredCount = await expireStaleBookingHolds();
    const [settings, bookings] = await Promise.all([
      getSettings(),
      listBookings(true),
    ]);

    const nowMs = Date.now();
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;
    let remindersSent = 0;

    for (const b of bookings) {
      if (b.status !== "confirmed" || !b.customer?.email) continue;
      const hoursUntil = (new Date(b.start_at).getTime() - nowMs) / (1000 * 60 * 60);

      // 24-hour window (23.5h - 24.5h) or 2-hour window (1.5h - 2.5h)
      if ((hoursUntil >= 23.5 && hoursUntil <= 24.5) || (hoursUntil >= 1.5 && hoursUntil <= 2.5)) {
        const res = await sendBookingReminderEmail({
          to: b.customer.email,
          customerName: b.customer.name,
          reference: b.reference,
          hoursUntil: hoursUntil > 12 ? 24 : 2,
          startAtIso: b.start_at,
          address: settings.address,
          manageUrl: `${baseUrl}/book/confirmation/${b.reference}`,
        });
        if (res.sent) remindersSent++;
      }
    }

    return NextResponse.json({ ok: true, expiredCount, remindersSent });
  } catch (err) {
    console.error("[api/cron/reminders]", err);
    return NextResponse.json({ error: "Cron error" }, { status: 500 });
  }
}
