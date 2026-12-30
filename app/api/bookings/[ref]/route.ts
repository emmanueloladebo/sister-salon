import { NextRequest, NextResponse } from "next/server";
import { getBookingByReference, getSettings } from "@/lib/db";
import { verifyManageToken } from "@/lib/auth";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ ref: string }> }
) {
  try {
    const { ref } = await context.params;
    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token");

    const [booking, settings] = await Promise.all([
      getBookingByReference(ref),
      getSettings(),
    ]);

    if (!booking) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    const canManage = verifyManageToken(token, booking.manage_token_hash);
    const msUntilStart = new Date(booking.start_at).getTime() - Date.now();
    const withinCancelWindow =
      msUntilStart >= settings.cancelWindowHours * 60 * 60 * 1000;

    return NextResponse.json({
      reference: booking.reference,
      status: booking.status,
      payment_status: booking.payment_status,
      start_at: booking.start_at,
      end_at: booking.end_at,
      total_kobo: booking.total_kobo,
      deposit_due_kobo: booking.deposit_due_kobo,
      amount_paid_kobo: booking.amount_paid_kobo,
      staff: booking.staff,
      services: booking.services,
      client_name: booking.customer?.name || "Client",
      canManage,
      withinCancelWindow,
      cancelWindowHours: settings.cancelWindowHours,
      cancellationPolicyText: settings.cancellationPolicyText,
      address: settings.address,
      whatsappLink: settings.whatsappLink,
      whatsapp: settings.whatsapp,
    });
  } catch (err) {
    console.error("[api/bookings/[ref]:GET]", err);
    return NextResponse.json({ error: "Error loading booking." }, { status: 500 });
  }
}
