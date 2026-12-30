"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, MessageCircle } from "lucide-react";
import { formatNaira } from "@/lib/format";

type OrderDetail = {
  reference: string;
  status: string;
  fulfilment: string;
  total_kobo: number;
  amount_paid_kobo: number;
  items?: Array<{ name_snapshot: string; quantity: number; unit_price_kobo: number }>;
  address: string;
  whatsapp: string;
  whatsappLink: string;
};

export default function CheckoutSuccessClient({ reference }: { reference: string }) {
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!reference) {
      setLoading(false);
      return;
    }
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(reference)}`);
      if (res.ok) setOrder((await res.json()) as OrderDetail);
    } finally {
      setLoading(false);
    }
  }, [reference]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!order || order.status !== "pending_payment") return;
    const t = setInterval(load, 4000);
    return () => clearInterval(t);
  }, [order, load]);

  if (loading) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center text-sm text-ink-soft">
        Loading order status...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-bold text-ink">Order received</h1>
        <Link
          href="/shop"
          className="mt-6 inline-flex rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white"
        >
          Back to shop
        </Link>
      </div>
    );
  }

  const paid = order.status === "paid" || order.status === "fulfilled";

  return (
    <div className="mx-auto max-w-xl px-4 py-14 sm:py-20">
      <div className="rounded-3xl border border-border bg-white p-8 text-center">
        {paid ? (
          <CheckCircle2 className="mx-auto h-12 w-12 text-brand" />
        ) : (
          <Clock className="mx-auto h-12 w-12 text-brand" />
        )}
        <p className="mt-3 text-xs font-semibold tracking-wider text-brand uppercase">
          Order {order.reference}
        </p>
        <h1 className="mt-1.5 font-serif text-3xl font-bold text-ink">
          {paid ? "Payment confirmed" : "Waiting for payment confirmation"}
        </h1>
        <p className="mt-2 text-sm text-ink-soft">
          {paid
            ? `Your order is confirmed. Fulfilment: ${order.fulfilment === "pickup" ? `Pickup at ${order.address}` : "Delivery"}.`
            : "We confirm orders automatically once Bachs completes your payment. You can also reach us on WhatsApp below."}
        </p>

        <div className="mt-6 rounded-2xl border border-border bg-cream-alt p-4 text-left text-sm">
          {(order.items || []).map((i, idx) => (
            <div key={idx} className="flex justify-between py-1">
              <span>
                {i.name_snapshot} × {i.quantity}
              </span>
              <span className="font-semibold">
                {formatNaira(i.unit_price_kobo * i.quantity)}
              </span>
            </div>
          ))}
          <div className="mt-2 flex justify-between border-t border-border pt-2 font-bold">
            <span>Total</span>
            <span className="text-brand">{formatNaira(order.total_kobo)}</span>
          </div>
        </div>

        <a
          href={`${order.whatsappLink}?text=${encodeURIComponent(
            `Hello, my order reference is ${order.reference}`
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-7 inline-flex min-h-[46px] items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white"
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp salon ({order.whatsapp})
        </a>
      </div>
    </div>
  );
}
