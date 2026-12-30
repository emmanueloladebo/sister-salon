import { NextRequest, NextResponse } from "next/server";
import {
  getBookingByReference,
  getSettings,
  listBookings,
  listExceptions,
  listSchedules,
  listServices,
  listStaff,
  updateBooking,
  withBookingLock,
} from "@/lib/db";
import { verifyManageToken } from "@/lib/auth";
import { getAvailableSlotsForDate } from "@/lib/availability";
import { toLagosDateString } from "@/lib/format";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ ref: string }> }
) {
  try {
    const { ref } = await context.params;
    const body = (await req.json()) as {
      token?: string;
      action?: "cancel" | "reschedule";
      reason?: string;
      startAt?: string;
      dateStr?: string;
    };

    const booking = await getBookingByReference(ref);
    if (!booking) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }
    if (!verifyManageToken(body.token, booking.manage_token_hash)) {
      return NextResponse.json({ error: "Invalid manage link." }, { status: 403 });
    }
    if (booking.status === "cancelled" || booking.status === "completed") {
      return NextResponse.json(
        { error: "This booking can no longer be changed." },
        { status: 400 }
      );
    }

    const settings = await getSettings();
    const msUntilStart = new Date(booking.start_at).getTime() - Date.now();
    if (msUntilStart < settings.cancelWindowHours * 60 * 60 * 1000) {
      return NextResponse.json(
        {
          error: `Changes must be made at least ${settings.cancelWindowHours} hours before your appointment. Please message us on WhatsApp.`,
        },
        { status: 400 }
      );
    }

    if (body.action === "cancel") {
      const updated = await updateBooking(booking.id, {
        status: "cancelled",
        cancelled_reason: body.reason?.trim() || "Cancelled by client",
      });
      return NextResponse.json({ status: updated.status });
    }

    if (body.action === "reschedule") {
      if (!body.startAt) {
        return NextResponse.json({ error: "Please choose a new time slot." }, { status: 400 });
      }
      const newStart = new Date(body.startAt);
      const dateStr = body.dateStr || toLagosDateString(newStart);

      const res = await withBookingLock(async () => {
        const [services, staff, schedules, exceptions, bookings] =
          await Promise.all([
            listServices(true),
            listStaff(true),
            listSchedules(),
            listExceptions(),
            listBookings(false),
          ]);

        const serviceIds = (booking.services || [])
          .map((s) => s.service_id)
          .filter(Boolean) as string[];

        const slots = getAvailableSlotsForDate({
          dateStr,
          serviceIds,
          staffId: booking.staff_id,
          services,
          staff,
          schedules,
          exceptions,
          bookings,
          settings,
          excludeBookingId: booking.id,
        });

        const match = slots.find(
          (s) => new Date(s.startAt).getTime() === newStart.getTime()
        );
        if (!match) {
          return { error: "That time slot is no longer available.", status: 409 as const };
        }

        const updated = await updateBooking(booking.id, {
          start_at: match.startAt,
          end_at: match.endAt,
        });
        return { updated };
      });

      if ("error" in res) {
        return NextResponse.json({ error: res.error }, { status: res.status });
      }
      return NextResponse.json({
        start_at: res.updated.start_at,
        end_at: res.updated.end_at,
        status: res.updated.status,
      });
    }

    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  } catch (err) {
    console.error("[api/bookings/[ref]/manage]", err);
    return NextResponse.json({ error: "Could not update booking." }, { status: 500 });
  }
}
