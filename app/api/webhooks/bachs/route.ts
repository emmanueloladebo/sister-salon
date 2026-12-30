import { NextRequest, NextResponse } from "next/server";
import {
  decrementStockForOrder,
  getBookingByReference,
  getOrderByReference,
  getSettings,
  hasWebhookEvent,
  listPayments,
  recordWebhookEvent,
  updateBooking,
  updateOrder,
  updatePayment,
} from "@/lib/db";
import { verifyBachsWebhookSignature } from "@/lib/bachs";
import {
  sendBookingConfirmationEmail,
  sendOrderConfirmationEmail,
} from "@/lib/email";

type BachsWebhookPayload = {
  id?: string;
  event_id?: string;
  type?: string;
  event?: string;
  data?: {
    id?: string;
    checkout_session_id?: string;
    payment_id?: string;
    amount?: number;
    amount_kobo?: number;
    currency?: string;
    metadata?: {
      reference?: string;
      kind?: "booking" | "order";
      amount_kobo?: string;
    };
  };
};

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const timestamp = req.headers.get("x-bachs-timestamp");
  const signature = req.headers.get("x-bachs-signature");

  const check = verifyBachsWebhookSignature({ rawBody, timestamp, signature });
  if (!check.valid) {
    return NextResponse.json(
      { error: check.reason || "Invalid signature" },
      { status: 401 }
    );
  }

  let payload: BachsWebhookPayload;
  try {
    payload = JSON.parse(rawBody) as BachsWebhookPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const eventId = String(payload.id || payload.event_id || "");
  const eventType = String(payload.type || payload.event || "");
  if (!eventId) {
    return NextResponse.json({ error: "Missing event id" }, { status: 400 });
  }

  // Idempotency dedupe
  if (await hasWebhookEvent(eventId)) {
    return NextResponse.json({ received: true, duplicate: true });
  }

  await recordWebhookEvent({
    provider: "bachs",
    event_id: eventId,
    type: eventType,
    payload,
  });

  const data = payload.data || {};
  const reference = data.metadata?.reference || "";
  const checkoutId = data.checkout_session_id || data.id || null;
  const paymentId = data.payment_id || data.id || null;
  const paidAmountKobo = Number(
    data.amount_kobo ?? data.amount ?? data.metadata?.amount_kobo ?? 0
  );

  const payments = await listPayments();
  const paymentRecord = payments.find(
    (p) => checkoutId && p.provider_checkout_id === checkoutId
  );

  const isSuccess =
    eventType === "checkout.completed" || eventType === "collection.succeeded";
  const isFailure =
    eventType === "collection.failed" || eventType === "collection.abandoned";
  const isRefund = eventType === "refund.paid";

  const settings = await getSettings();
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;

  if (reference.startsWith("TSS-")) {
    const booking = await getBookingByReference(reference);
    if (!booking) return NextResponse.json({ received: true });

    if (isSuccess) {
      // Verify amount matches expected deposit before fulfilling
      if (paidAmountKobo > 0 && paidAmountKobo < booking.deposit_due_kobo) {
        console.error("[webhook:bachs] Amount mismatch for booking", reference, {
          expected: booking.deposit_due_kobo,
          received: paidAmountKobo,
        });
        return NextResponse.json(
          { error: "Amount mismatch" },
          { status: 400 }
        );
      }

      if (booking.status !== "confirmed") {
        const finalPaid = paidAmountKobo > 0 ? paidAmountKobo : booking.deposit_due_kobo;
        const payStatus =
          booking.total_kobo > 0 && finalPaid >= booking.total_kobo
            ? "paid"
            : "deposit_paid";

        await updateBooking(booking.id, {
          status: "confirmed",
          payment_status: payStatus,
          amount_paid_kobo: finalPaid,
          hold_expires_at: null,
        });

        if (paymentRecord) {
          await updatePayment(paymentRecord.id, {
            status: "succeeded",
            provider_payment_id: paymentId,
            raw_event_ids: [...paymentRecord.raw_event_ids, eventId],
          });
        }

        if (booking.customer?.email) {
          await sendBookingConfirmationEmail({
            to: booking.customer.email,
            customerName: booking.customer.name,
            reference: booking.reference,
            services: (booking.services || []).map((s) => s.name_snapshot),
            staffName: booking.staff?.name || "Stylist",
            startAtIso: booking.start_at,
            durationMinutes: (booking.services || []).reduce(
              (sum, s) => sum + s.duration_snapshot,
              0
            ),
            totalKobo: booking.total_kobo,
            amountPaidKobo: finalPaid,
            address: settings.address,
            manageUrl: `${baseUrl}/book/confirmation/${booking.reference}`,
          });
        }
      }
    } else if (isFailure && booking.status === "pending_payment") {
      await updateBooking(booking.id, { status: "expired" });
      if (paymentRecord) {
        await updatePayment(paymentRecord.id, {
          status: eventType === "collection.abandoned" ? "abandoned" : "failed",
          raw_event_ids: [...paymentRecord.raw_event_ids, eventId],
        });
      }
    } else if (isRefund) {
      await updateBooking(booking.id, { payment_status: "refunded" });
      if (paymentRecord) {
        await updatePayment(paymentRecord.id, {
          status: "refunded",
          raw_event_ids: [...paymentRecord.raw_event_ids, eventId],
        });
      }
    }
  } else if (reference.startsWith("ORD-")) {
    const order = await getOrderByReference(reference);
    if (!order) return NextResponse.json({ received: true });

    if (isSuccess) {
      if (paidAmountKobo > 0 && paidAmountKobo < order.total_kobo) {
        console.error("[webhook:bachs] Amount mismatch for order", reference, {
          expected: order.total_kobo,
          received: paidAmountKobo,
        });
        return NextResponse.json({ error: "Amount mismatch" }, { status: 400 });
      }

      if (order.status === "pending_payment") {
        await updateOrder(order.id, {
          status: "paid",
          amount_paid_kobo: paidAmountKobo > 0 ? paidAmountKobo : order.total_kobo,
        });
        // Decrement stock ONLY on paid webhook
        await decrementStockForOrder(order.id);

        if (paymentRecord) {
          await updatePayment(paymentRecord.id, {
            status: "succeeded",
            provider_payment_id: paymentId,
            raw_event_ids: [...paymentRecord.raw_event_ids, eventId],
          });
        }

        if (order.customer?.email) {
          await sendOrderConfirmationEmail({
            to: order.customer.email,
            customerName: order.customer.name,
            reference: order.reference,
            totalKobo: order.total_kobo,
            fulfilment: order.fulfilment,
            address: settings.address,
          });
        }
      }
    } else if (isFailure && order.status === "pending_payment") {
      if (paymentRecord) {
        await updatePayment(paymentRecord.id, {
          status: eventType === "collection.abandoned" ? "abandoned" : "failed",
          raw_event_ids: [...paymentRecord.raw_event_ids, eventId],
        });
      }
    } else if (isRefund) {
      await updateOrder(order.id, { status: "refunded" });
      if (paymentRecord) {
        await updatePayment(paymentRecord.id, {
          status: "refunded",
          raw_event_ids: [...paymentRecord.raw_event_ids, eventId],
        });
      }
    }
  }

  return NextResponse.json({ received: true });
}
