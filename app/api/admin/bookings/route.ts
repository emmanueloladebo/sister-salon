import { NextRequest, NextResponse } from "next/server";
import { createManageToken, getAdminSession } from "@/lib/auth";
import {
  createBookingRecord,
  listBookings,
  listServices,
  updateBooking,
  upsertCustomer,
  withBookingLock,
} from "@/lib/db";
import {
  csvEscape,
  formatLagosDate,
  formatLagosTime,
  lagosLocalToUtc,
  makeReference,
  normalizeWhatsapp,
} from "@/lib/format";
import type { BookingStatus } from "@/lib/types";

export async function GET(req: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const format = new URL(req.url).searchParams.get("format");
  const bookings = await listBookings(true);

  if (format === "csv") {
    const header = [
      "Reference",
      "Status",
      "Payment Status",
      "Date",
      "Time",
      "Client Name",
      "WhatsApp",
      "Email",
      "Staff",
      "Services",
      "Total (NGN)",
      "Paid (NGN)",
      "Source",
      "Notes",
    ].join(",");
    const rows = bookings.map((b) =>
      [
        csvEscape(b.reference),
        csvEscape(b.status),
        csvEscape(b.payment_status),
        csvEscape(formatLagosDate(b.start_at)),
        csvEscape(formatLagosTime(b.start_at)),
        csvEscape(b.customer?.name),
        csvEscape(b.customer?.whatsapp),
        csvEscape(b.customer?.email),
        csvEscape(b.staff?.name),
        csvEscape((b.services || []).map((s) => s.name_snapshot).join(" | ")),
        csvEscape(Math.round(b.total_kobo / 100)),
        csvEscape(Math.round(b.amount_paid_kobo / 100)),
        csvEscape(b.source),
        csvEscape(b.client_notes || b.admin_notes),
      ].join(",")
    );
    return new NextResponse([header, ...rows].join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="bookings.csv"',
      },
    });
  }

  return NextResponse.json({ bookings });
}

export async function POST(req: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await req.json()) as {
      name: string;
      whatsapp: string;
      email?: string;
      staff_id: string;
      service_ids: string[];
      date: string; // YYYY-MM-DD
      time: string; // HH:MM
      source?: "admin" | "walk_in";
      notes?: string;
    };

    if (!body.name?.trim() || !body.whatsapp?.trim() || !body.staff_id || !body.date || !body.time) {
      return NextResponse.json({ error: "Missing required booking fields." }, { status: 400 });
    }

    const booking = await withBookingLock(async () => {
      const services = await listServices(false);
      const selected = services.filter((s) => (body.service_ids || []).includes(s.id));
      const totalMins =
        selected.length > 0
          ? selected.reduce((sum, s) => sum + s.duration_minutes, 0)
          : 60;
      const totalKobo = selected.reduce((sum, s) => sum + (s.price_kobo ?? 0), 0);

      const startAt = lagosLocalToUtc(body.date, body.time);
      const endAt = new Date(startAt.getTime() + totalMins * 60 * 1000);
      const customer = await upsertCustomer({
        name: body.name.trim(),
        whatsapp: normalizeWhatsapp(body.whatsapp),
        email: body.email?.trim() || null,
      });
      const { hash } = createManageToken();

      return createBookingRecord(
        {
          reference: makeReference("TSS"),
          customer_id: customer.id,
          staff_id: body.staff_id,
          status: "confirmed",
          start_at: startAt.toISOString(),
          end_at: endAt.toISOString(),
          buffer_minutes: 10,
          total_kobo: totalKobo,
          deposit_due_kobo: 0,
          amount_paid_kobo: 0,
          payment_status: "pay_at_salon",
          source: body.source || "walk_in",
          client_notes: "",
          admin_notes: (body.notes || "").trim(),
          manage_token_hash: hash,
          hold_expires_at: null,
          cancelled_reason: null,
        },
        selected.map((s) => ({
          service_id: s.id,
          name_snapshot: s.name,
          duration_snapshot: s.duration_minutes,
          price_snapshot_kobo: s.price_kobo,
        }))
      );
    });

    return NextResponse.json({ booking });
  } catch (err) {
    console.error("[admin/bookings:POST]", err);
    return NextResponse.json({ error: "Could not create booking." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = (await req.json()) as {
    id: string;
    status?: BookingStatus;
    admin_notes?: string;
    cancelled_reason?: string;
  };
  if (!body.id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  const updated = await updateBooking(body.id, {
    ...(body.status ? { status: body.status } : {}),
    ...(body.admin_notes !== undefined ? { admin_notes: body.admin_notes } : {}),
    ...(body.cancelled_reason !== undefined ? { cancelled_reason: body.cancelled_reason } : {}),
  });
  return NextResponse.json({ booking: updated });
}
