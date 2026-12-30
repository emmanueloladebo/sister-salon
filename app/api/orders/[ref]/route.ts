import { NextRequest, NextResponse } from "next/server";
import { getOrderByReference, getSettings } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ ref: string }> }
) {
  try {
    const { ref } = await context.params;
    const [order, settings] = await Promise.all([
      getOrderByReference(ref),
      getSettings(),
    ]);

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    return NextResponse.json({
      reference: order.reference,
      status: order.status,
      fulfilment: order.fulfilment,
      delivery_fee_kobo: order.delivery_fee_kobo,
      total_kobo: order.total_kobo,
      amount_paid_kobo: order.amount_paid_kobo,
      items: order.items,
      address: settings.address,
      whatsapp: settings.whatsapp,
      whatsappLink: settings.whatsappLink,
    });
  } catch (err) {
    console.error("[api/orders/[ref]:GET]", err);
    return NextResponse.json({ error: "Error loading order." }, { status: 500 });
  }
}
