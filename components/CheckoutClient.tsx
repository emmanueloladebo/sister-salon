"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  MapPin,
  ShoppingBag,
  Truck,
} from "lucide-react";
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
  const [loaded, setLoaded] = useState(false);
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
    setLoaded(true);
  }, []);

  const itemCount = items.reduce((s, i) => s + i.quantity, 0);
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
      router.push(
        `/checkout/success?ref=${encodeURIComponent(data.reference || "")}`
      );
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!loaded) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-24 text-center text-sm text-ink-soft">
        Loading checkout...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <section className="min-h-[70vh] bg-cream py-16">
        <div className="mx-auto max-w-lg rounded-3xl border border-border bg-white p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-cream-alt text-brand">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-serif text-3xl font-bold text-ink">
            Checkout
          </h1>
          <p className="mt-2 text-sm text-ink-soft">
            Your cart is empty. Add items from the shop before checking out.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex min-h-[48px] items-center justify-center rounded-full bg-brand px-7 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover"
          >
            Back to shop
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-[75vh] overflow-x-clip bg-cream py-10 sm:py-16">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="border-b border-border pb-6">
          <Link
            href="/cart"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to cart
          </Link>
          <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Checkout
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            No account needed. Enter your details and pay securely online.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start"
        >
          {/* Left Form Sections */}
          <div className="min-w-0 space-y-6 lg:col-span-7">
            {/* Contact details */}
            <div className="rounded-3xl border border-border bg-white p-6 sm:p-7">
              <h2 className="font-serif text-xl font-bold text-ink">
                Your details
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-ink">
                    Full name *
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Tolu Adeyemi"
                    className="w-full rounded-xl border border-border bg-cream px-4 py-3 text-sm text-ink outline-none focus:border-brand"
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
                    placeholder="08012345678"
                    className="w-full rounded-xl border border-border bg-cream px-4 py-3 text-sm text-ink outline-none focus:border-brand"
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
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-border bg-cream px-4 py-3 text-sm text-ink outline-none focus:border-brand"
                  />
                </div>
              </div>
            </div>

            {/* Pickup or Delivery */}
            <div className="rounded-3xl border border-border bg-white p-6 sm:p-7">
              <h2 className="font-serif text-xl font-bold text-ink">
                How would you like to get it?
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                    fulfilment === "pickup"
                      ? "border-brand bg-cream-alt"
                      : "border-border bg-cream hover:border-brand/50"
                  }`}
                >
                  <input
                    type="radio"
                    checked={fulfilment === "pickup"}
                    onChange={() => setFulfilment("pickup")}
                    className="mt-1 accent-brand"
                  />
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
                      <MapPin className="h-4 w-4 text-brand" />
                      Pickup at salon
                    </p>
                    <p className="mt-0.5 text-xs text-ink-soft">
                      {address} · Free
                    </p>
                  </div>
                </label>

                {deliveryEnabled && (
                  <label
                    className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                      fulfilment === "delivery"
                        ? "border-brand bg-cream-alt"
                        : "border-border bg-cream hover:border-brand/50"
                    }`}
                  >
                    <input
                      type="radio"
                      checked={fulfilment === "delivery"}
                      onChange={() => setFulfilment("delivery")}
                      className="mt-1 accent-brand"
                    />
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 text-sm font-bold text-ink">
                        <Truck className="h-4 w-4 text-brand" />
                        Delivery
                      </p>
                      <p className="mt-0.5 text-xs text-ink-soft">
                        {formatNairaOrFree(deliveryFeeKobo)}
                      </p>
                    </div>
                  </label>
                )}
              </div>

              {fulfilment === "delivery" && (
                <div className="mt-4">
                  <label className="mb-1.5 block text-xs font-semibold text-ink">
                    Delivery address *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="House number, street, estate, and landmark"
                    className="w-full rounded-xl border border-border bg-cream px-4 py-3 text-sm text-ink outline-none focus:border-brand"
                  />
                </div>
              )}

              <div className="mt-4">
                <label className="mb-1.5 block text-xs font-semibold text-ink">
                  Order notes (optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any special request or preferred pickup time"
                  className="w-full rounded-xl border border-border bg-cream px-4 py-3 text-sm text-ink outline-none focus:border-brand"
                />
              </div>
            </div>

            {error && (
              <p className="rounded-2xl border border-brand/25 bg-cream-alt px-4 py-3 text-sm font-medium text-brand">
                {error}
              </p>
            )}
          </div>

          {/* Right Sticky Order Summary */}
          <aside className="min-w-0 lg:sticky lg:top-24 lg:col-span-5">
            <div className="rounded-3xl border border-border bg-brand-deep p-6 text-white sm:p-7">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-bold">Order summary</h2>
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold">
                  {itemCount} {itemCount === 1 ? "item" : "items"}
                </span>
              </div>

              <ul className="mt-5 divide-y divide-white/15 text-sm">
                {items.map((i) => (
                  <li
                    key={i.key}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-white">
                        {i.name}
                      </p>
                      <p className="text-xs text-cream-alt">
                        Qty {i.quantity} × {formatNaira(i.unitPriceKobo)}
                      </p>
                    </div>
                    <span className="shrink-0 font-semibold text-white">
                      {formatNaira(i.unitPriceKobo * i.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-4 space-y-2 border-t border-white/15 pt-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-cream-alt">Subtotal</span>
                  <span>{formatNaira(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-cream-alt">
                    {fulfilment === "delivery" ? "Delivery" : "Pickup"}
                  </span>
                  <span>{formatNairaOrFree(fee)}</span>
                </div>
                <div className="flex items-baseline justify-between border-t border-white/15 pt-3 text-base font-bold">
                  <span>Total</span>
                  <span className="font-serif text-2xl">
                    {formatNaira(total)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-cream px-6 py-3 text-sm font-semibold text-brand-deep transition hover:bg-white disabled:opacity-60"
              >
                {submitting ? "Processing..." : `Pay ${formatNaira(total)}`}
                <ArrowRight className="h-4 w-4" />
              </button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-cream-alt">
                <Lock className="h-3 w-3" />
                Secure hosted checkout via Bachs
              </p>
            </div>
          </aside>
        </form>
      </div>
    </section>
  );
}
