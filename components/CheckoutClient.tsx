"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { clearCart, readCart, type CartItem } from "@/lib/cart";
import { formatNaira, formatNairaOrFree } from "@/lib/format";

type Props = {
  deliveryEnabled: boolean;
  deliveryFeeKobo: number;
  address: string;
};

export default function CheckoutClient({
  deliveryEnabled,
  deliveryFeeKobo,
  address,
}: Props) {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [fulfilment, setFulfilment] = useState<"pickup" | "delivery">("pickup");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setItems(readCart());
  }, []);

  const subtotal = items.reduce((s, i) => s + i.unitPriceKobo * i.quantity, 0);
  const fee = fulfilment === "delivery" ? deliveryFeeKobo : 0;
  const total = subtotal + fee;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            quantity: i.quantity,
          })),
          name,
          whatsapp,
          email,
          fulfilment,
          deliveryAddress,
          notes,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        checkoutUrl?: string;
        successUrl?: string;
        reference?: string;
      };
      if (!res.ok) {
        setError(data.error || "Could not place order.");
        return;
      }
      clearCart();
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      router.push(`/checkout/success?ref=${encodeURIComponent(data.reference || "")}`);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl font-bold text-ink">Checkout</h1>
        <p className="mt-2 text-sm text-ink-soft">Your cart is empty.</p>
        <Link
          href="/shop"
          className="mt-6 inline-flex rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white"
        >
          Back to shop
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="font-serif text-3xl font-bold text-ink sm:text-4xl">
        Checkout
      </h1>
      <form onSubmit={handleSubmit} className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 rounded-3xl border border-border bg-white p-6 sm:p-8 lg:col-span-7">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">
              Full name *
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-border bg-cream px-4 py-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">
              WhatsApp number *
            </label>
            <input
              required
              type="tel"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              className="w-full rounded-xl border border-border bg-cream px-4 py-3 text-sm"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">
              Email (for receipt)
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-border bg-cream px-4 py-3 text-sm"
            />
          </div>

          <div className="pt-2">
            <p className="mb-2 text-xs font-semibold tracking-wider text-ink uppercase">
              Fulfilment
            </p>
            <div className="space-y-2">
              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-border p-3 text-sm">
                <input
                  type="radio"
                  checked={fulfilment === "pickup"}
                  onChange={() => setFulfilment("pickup")}
                  className="accent-brand"
                />
                <span>Pickup at {address} (Free)</span>
              </label>
              {deliveryEnabled && (
                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-border p-3 text-sm">
                  <input
                    type="radio"
                    checked={fulfilment === "delivery"}
                    onChange={() => setFulfilment("delivery")}
                    className="accent-brand"
                  />
                  <span>Delivery ({formatNairaOrFree(deliveryFeeKobo)})</span>
                </label>
              )}
            </div>
          </div>

          {fulfilment === "delivery" && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink">
                Delivery address *
              </label>
              <textarea
                rows={2}
                required
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                className="w-full rounded-xl border border-border bg-cream px-4 py-3 text-sm"
              />
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink">
              Notes (optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-border bg-cream px-4 py-3 text-sm"
            />
          </div>

          {error && <p className="text-xs font-medium text-brand">{error}</p>}
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-border bg-cream-alt p-6">
            <h2 className="font-serif text-xl font-bold text-ink">
              Order summary
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {items.map((i) => (
                <li key={i.key} className="flex justify-between gap-3">
                  <span className="text-ink-soft">
                    {i.name} × {i.quantity}
                  </span>
                  <span className="font-medium text-ink">
                    {formatNaira(i.unitPriceKobo * i.quantity)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-soft">Subtotal</span>
                <span>{formatNaira(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-soft">Delivery</span>
                <span>{formatNairaOrFree(fee)}</span>
              </div>
              <div className="flex justify-between pt-1 text-base font-bold text-ink">
                <span>Total</span>
                <span className="text-brand">{formatNaira(total)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover disabled:opacity-60"
            >
              {submitting ? "Processing..." : `Pay ${formatNaira(total)}`}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
