import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  listPayments,
  updateBooking,
  updateOrder,
  updatePayment,
} from "@/lib/db";
import { formatRefundEvent, getPaymentRefundTotal } from "@/lib/refunds";

export async function PATCH(req: NextRequest) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      id?: string;
      refund_amount_kobo?: number;
      reason?: string;
      mark_linked_cancelled?: boolean;
    };

    if (!body.id) {
      return NextResponse.json(
        { error: "Payment ID is required." },
        { status: 400 }
      );
    }

    const payments = await listPayments();
    const payment = payments.find((p) => p.id === body.id);
    if (!payment) {
      return NextResponse.json(
        { error: "Payment not found." },
        { status: 404 }
      );
    }

    if (payment.status !== "succeeded" && payment.status !== "refunded") {
      return NextResponse.json(
        { error: "Only succeeded payments can be refunded." },
        { status: 400 }
      );
    }

    const alreadyRefunded = getPaymentRefundTotal(payment);
    const remaining = Math.max(0, payment.amount_kobo - alreadyRefunded);
    if (remaining <= 0) {
      return NextResponse.json(
        { error: "This payment is already fully refunded." },
        { status: 400 }
      );
    }

    const amountKobo = Math.round(Number(body.refund_amount_kobo || 0));
    if (!Number.isFinite(amountKobo) || amountKobo <= 0) {
      return NextResponse.json(
        { error: "Enter a valid refund amount." },
        { status: 400 }
      );
    }
    if (amountKobo > remaining) {
      return NextResponse.json(
        { error: "Refund amount cannot exceed the remaining paid balance." },
        { status: 400 }
      );
    }

    const reason = (body.reason || "Manual bank refund").trim();
    const eventEntry = formatRefundEvent(amountKobo, reason);
    const nextEvents = [...(payment.raw_event_ids || []), eventEntry];
    const newTotalRefunded = alreadyRefunded + amountKobo;
    const isFullRefund = newTotalRefunded >= payment.amount_kobo;

    const updated = await updatePayment(payment.id, {
      raw_event_ids: nextEvents,
      status: isFullRefund ? "refunded" : payment.status,
    });

    if (body.mark_linked_cancelled) {
      if (payment.booking_id) {
        await updateBooking(payment.booking_id, {
          status: "cancelled",
          payment_status: "refunded",
          cancelled_reason: reason || "Refunded manually",
        });
      } else if (payment.order_id && isFullRefund) {
        await updateOrder(payment.order_id, {
          status: "refunded",
        });
      }
    }

    return NextResponse.json({
      payment: updated,
      total_refunded_kobo: newTotalRefunded,
      is_full_refund: isFullRefund,
    });
  } catch (err) {
    console.error("Manual refund error:", err);
    return NextResponse.json(
      { error: "Could not log refund." },
      { status: 500 }
    );
  }
}
