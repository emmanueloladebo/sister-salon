import { NextRequest, NextResponse } from "next/server";
import {
  createOrderRecord,
  createPaymentRecord,
  getSettings,
  listProducts,
  updatePayment,
  upsertCustomer,
} from "@/lib/db";
import { createBachsCheckoutSession, isBachsConfigured } from "@/lib/bachs";
import { isValidPhone, makeReference, normalizeWhatsapp } from "@/lib/format";

type CartInputItem = {
  productId: string;
  variantId?: string | null;
  quantity: number;
};

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      items?: CartInputItem[];
      name?: string;
      whatsapp?: string;
      email?: string;
      fulfilment?: "pickup" | "delivery";
      deliveryAddress?: string;
      notes?: string;
    };

    const items = Array.isArray(body.items) ? body.items : [];
    const name = (body.name || "").trim();
    const rawWhatsapp = (body.whatsapp || "").trim();
    const email = (body.email || "").trim().toLowerCase() || null;
    const fulfilment = body.fulfilment === "delivery" ? "delivery" : "pickup";
    const deliveryAddress = (body.deliveryAddress || "").trim();

    if (items.length === 0) {
      return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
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

    const [settings, products] = await Promise.all([
      getSettings(),
      listProducts(true),
    ]);

    if (fulfilment === "delivery") {
      if (!settings.deliveryEnabled) {
        return NextResponse.json(
          { error: "Delivery is not available yet. Please select pickup at the salon." },
          { status: 400 }
        );
      }
      if (!deliveryAddress) {
        return NextResponse.json(
          { error: "Please enter your delivery address." },
          { status: 400 }
        );
      }
    }

    // Validate items & stock against DB (do NOT decrement stock until paid webhook!)
    const snapshots: Array<{
      product_id: string;
      variant_id: string | null;
      name_snapshot: string;
      unit_price_kobo: number;
      quantity: number;
    }> = [];
    let subtotalKobo = 0;

    for (const ci of items) {
      const qty = Math.floor(Number(ci.quantity));
      if (!qty || qty <= 0) {
        return NextResponse.json({ error: "Invalid item quantity." }, { status: 400 });
      }
      const product = products.find((p) => p.id === ci.productId);
      if (!product) {
        return NextResponse.json(
          { error: "One of the items in your cart is no longer available." },
          { status: 400 }
        );
      }

      if (ci.variantId) {
        const variant = product.variants?.find((v) => v.id === ci.variantId && v.active);
        if (!variant) {
          return NextResponse.json(
            { error: `Selected option for ${product.name} is unavailable.` },
            { status: 400 }
          );
        }
        if (variant.stock !== null && variant.stock < qty) {
          return NextResponse.json(
            { error: `${product.name} (${variant.name}) is out of stock or has limited quantity.` },
            { status: 409 }
          );
        }
        snapshots.push({
          product_id: product.id,
          variant_id: variant.id,
          name_snapshot: `${product.name} — ${variant.name}`,
          unit_price_kobo: variant.price_kobo,
          quantity: qty,
        });
        subtotalKobo += variant.price_kobo * qty;
      } else {
        if (product.stock !== null && product.stock < qty) {
          return NextResponse.json(
            { error: `${product.name} is out of stock or has limited quantity.` },
            { status: 409 }
          );
        }
        snapshots.push({
          product_id: product.id,
          variant_id: null,
          name_snapshot: product.name,
          unit_price_kobo: product.price_kobo,
          quantity: qty,
        });
        subtotalKobo += product.price_kobo * qty;
      }
    }

    const deliveryFeeKobo = fulfilment === "delivery" ? settings.deliveryFeeKobo : 0;
    const totalKobo = subtotalKobo + deliveryFeeKobo;

    const customer = await upsertCustomer({
      name,
      whatsapp: normalizeWhatsapp(rawWhatsapp),
      email,
    });

    const reference = makeReference("ORD");
    const order = await createOrderRecord(
      {
        reference,
        customer_id: customer.id,
        status: "pending_payment",
        fulfilment,
        delivery_address: fulfilment === "delivery" ? deliveryAddress : "",
        delivery_fee_kobo: deliveryFeeKobo,
        total_kobo: totalKobo,
        amount_paid_kobo: 0,
        notes: (body.notes || "").trim(),
      },
      snapshots
    );

    const payment = await createPaymentRecord({
      booking_id: null,
      order_id: order.id,
      provider: "bachs",
      provider_checkout_id: null,
      provider_payment_id: null,
      amount_kobo: totalKobo,
      currency: "NGN",
      status: "pending",
      raw_event_ids: [],
    });

    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;
    const successUrl = `${baseUrl}/checkout/success?ref=${encodeURIComponent(reference)}`;

    if (isBachsConfigured()) {
      const checkout = await createBachsCheckoutSession({
        reference,
        kind: "order",
        amountKobo: totalKobo,
        description: `Order ${reference} — The Salon Sisters NG`,
        customerEmail: email,
        customerName: name,
        successUrl,
        cancelUrl: `${baseUrl}/checkout`,
      });

      await updatePayment(payment.id, {
        provider_checkout_id: checkout.checkoutId,
      });

      return NextResponse.json({
        reference,
        status: order.status,
        checkoutUrl: checkout.checkoutUrl,
        successUrl,
      });
    }

    // Fallback when Bachs keys aren't configured yet (unpaid order created for manual WhatsApp completion)
    return NextResponse.json({
      reference,
      status: order.status,
      paymentPendingSetup: true,
      successUrl,
    });
  } catch (err) {
    console.error("[api/orders:POST]", err);
    return NextResponse.json(
      { error: "Could not place your order. Please try again." },
      { status: 500 }
    );
  }
}
