import { NextRequest, NextResponse } from "next/server";
import {
  createBookingRecord,
  createPaymentRecord,
  expireStaleBookingHolds,
  findActiveDiscountCode,
  getSettings,
  incrementDiscountUse,
  listBookings,
  listExceptions,
  listSchedules,
  listServices,
  listStaff,
  updatePayment,
  upsertCustomer,
  withBookingLock,
} from "@/lib/db";
import {
  calculateBookingPricing,
  getAvailableSlotsForDate,
} from "@/lib/availability";
import { createManageToken } from "@/lib/auth";
import { createBachsCheckoutSession, isBachsConfigured } from "@/lib/bachs";
import { sendBookingConfirmationEmail } from "@/lib/email";
import {
  isValidPhone,
  makeReference,
  normalizeWhatsapp,
  toLagosDateString,
} from "@/lib/format";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      serviceIds?: string[];
      peopleByServiceId?: Record<string, number>;
      discountCode?: string;
      staffId?: string;
      startAt?: string;
      dateStr?: string;
      name?: string;
      whatsapp?: string;
      email?: string;
      notes?: string;
      paymentChoice?: "part" | "full";
    };

    const serviceIds = Array.isArray(body.serviceIds)
      ? body.serviceIds.filter(Boolean)
      : [];
    const peopleByServiceId = body.peopleByServiceId || {};
    const name = (body.name || "").trim();
    const rawWhatsapp = (body.whatsapp || "").trim();
    const email = (body.email || "").trim().toLowerCase() || null;
    const notes = (body.notes || "").trim();
    const requestedStaffId = body.staffId || "any";

    if (serviceIds.length === 0) {
      return NextResponse.json({ error: "Please select at least one service." }, { status: 400 });
    }
    if (!name || name.length < 2) {
      return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
    }
    if (!rawWhatsapp || !isValidPhone(rawWhatsapp)) {
      return NextResponse.json(
        { error: "Please enter a valid WhatsApp phone number." },
        { status: 400 }
      );
    }
    if (!body.startAt) {
      return NextResponse.json({ error: "Please pick a date and time." }, { status: 400 });
    }

    const whatsapp = normalizeWhatsapp(rawWhatsapp);
    const startDate = new Date(body.startAt);
    if (Number.isNaN(startDate.getTime())) {
      return NextResponse.json({ error: "Invalid time slot selected." }, { status: 400 });
    }
    const dateStr = body.dateStr || toLagosDateString(startDate);

    // Transactional availability re-check + insert (prevents double-booking)
    const result = await withBookingLock(async () => {
      await expireStaleBookingHolds();

      const [settings, services, staff, schedules, exceptions, bookings] =
        await Promise.all([
          getSettings(),
          listServices(true),
          listStaff(true),
          listSchedules(),
          listExceptions(),
          listBookings(false),
        ]);

      const selectedServices = services.filter((s) => serviceIds.includes(s.id));
      if (selectedServices.length !== serviceIds.length) {
        return { error: "One or more selected services are unavailable.", status: 400 as const };
      }

      const discount = body.discountCode
        ? await findActiveDiscountCode(body.discountCode)
        : null;

      const slots = getAvailableSlotsForDate({
        dateStr,
        serviceIds,
        peopleByServiceId,
        staffId: requestedStaffId,
        services,
        staff,
        schedules,
        exceptions,
        bookings,
        settings,
      });

      const matchingSlot = slots.find(
        (s) => new Date(s.startAt).getTime() === startDate.getTime()
      );
      if (!matchingSlot) {
        return {
          error:
            "That time slot was just taken. Please go back and pick another available time.",
          status: 409 as const,
        };
      }

      const paymentChoice: "part" | "full" =
        body.paymentChoice === "full" ? "full" : "part";

      const pricing = calculateBookingPricing(
        selectedServices,
        settings,
        peopleByServiceId,
        discount ? { type: discount.type, value: discount.value } : null,
        paymentChoice
      );

      // Priced bookings MUST pay online (part retention >= 50% or full 100%)
      if (!pricing.hasUnpricedService && pricing.depositDueKobo > 0 && !isBachsConfigured()) {
        return {
          error:
            "Online payment is not connected yet. Please try again shortly or message us on WhatsApp.",
          status: 503 as const,
        };
      }

      const requiresOnlinePayment =
        !pricing.hasUnpricedService && pricing.depositDueKobo > 0;

      const customer = await upsertCustomer({ name, whatsapp, email });
      const reference = makeReference("TSS");
      const { raw: manageToken, hash: manageTokenHash } = createManageToken();

      const isPendingPayment = requiresOnlinePayment;
      const holdExpiresAt = isPendingPayment
        ? new Date(Date.now() + 15 * 60 * 1000).toISOString()
        : null;
      const onlineChargeKobo = isPendingPayment
        ? pricing.depositDueKobo + pricing.processingFeeKobo
        : 0;

      const booking = await createBookingRecord(
        {
          reference,
          customer_id: customer.id,
          staff_id: matchingSlot.staffId,
          status: isPendingPayment ? "pending_payment" : "confirmed",
          start_at: matchingSlot.startAt,
          end_at: matchingSlot.endAt,
          buffer_minutes: pricing.bufferMinutes,
          total_kobo: pricing.totalKobo,
          discount_code: discount?.code || null,
          discount_kobo: pricing.discountKobo,
          processing_fee_kobo: isPendingPayment ? pricing.processingFeeKobo : 0,
          deposit_due_kobo: onlineChargeKobo,
          amount_paid_kobo: 0,
          payment_status: isPendingPayment ? "unpaid" : "pay_at_salon",
          source: "website",
          client_notes: notes,
          admin_notes: "",
          manage_token_hash: manageTokenHash,
          hold_expires_at: holdExpiresAt,
          cancelled_reason: null,
        },
        selectedServices.map((s) => ({
          service_id: s.id,
          name_snapshot: s.name,
          duration_snapshot: s.duration_minutes * Math.max(1, peopleByServiceId[s.id] || 1),
          price_snapshot_kobo: s.price_kobo,
          people_snapshot: Math.max(1, peopleByServiceId[s.id] || 1),
        }))
      );

      if (discount) {
        await incrementDiscountUse(discount.code);
      }

      return {
        booking,
        manageToken,
        settings,
        selectedServices,
        pricing,
        customer,
        isPendingPayment,
        onlineChargeKobo,
      };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;
    const confirmationUrl = `${baseUrl}/book/confirmation/${result.booking.reference}?token=${encodeURIComponent(result.manageToken)}`;

    if (result.isPendingPayment) {
      const payment = await createPaymentRecord({
        booking_id: result.booking.id,
        order_id: null,
        provider: "bachs",
        provider_checkout_id: null,
        provider_payment_id: null,
        amount_kobo: result.onlineChargeKobo,
        currency: "NGN",
        status: "pending",
        raw_event_ids: [],
      });

      const checkout = await createBachsCheckoutSession({
        reference: result.booking.reference,
        kind: "booking",
        amountKobo: result.onlineChargeKobo,
        description: `Deposit for ${result.selectedServices.map((s) => s.name).join(", ")} (${result.booking.reference})`,
        customerEmail: result.customer.email,
        customerName: result.customer.name,
        successUrl: confirmationUrl,
        cancelUrl: `${baseUrl}/book`,
      });

      await updatePayment(payment.id, {
        provider_checkout_id: checkout.checkoutId,
      });

      return NextResponse.json({
        reference: result.booking.reference,
        manageToken: result.manageToken,
        status: result.booking.status,
        checkoutUrl: checkout.checkoutUrl,
        confirmationUrl,
      });
    }

    if (result.customer.email) {
      await sendBookingConfirmationEmail({
        to: result.customer.email,
        customerName: result.customer.name,
        reference: result.booking.reference,
        services: result.selectedServices.map((s) => s.name),
        staffName: result.booking.staff?.name || "Assigned stylist",
        startAtIso: result.booking.start_at,
        durationMinutes: result.pricing.totalDurationMinutes,
        totalKobo: result.pricing.totalKobo,
        amountPaidKobo: 0,
        address: result.settings.address,
        manageUrl: confirmationUrl,
      });
    }

    return NextResponse.json({
      reference: result.booking.reference,
      manageToken: result.manageToken,
      status: result.booking.status,
      confirmationUrl,
    });
  } catch (err) {
    console.error("[api/bookings:POST]", err);
    return NextResponse.json(
      { error: "Could not complete your booking. Please try again." },
      { status: 500 }
    );
  }
}
