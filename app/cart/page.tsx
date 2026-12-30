"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import { readCart, updateCartQty, type CartItem } from "@/lib/cart";
import { formatNaira } from "@/lib/format";

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setItems(readCart());
    setLoaded(true);
    const onUpdate = () => setItems(readCart());
    window.addEventListener("tss-cart-updated", onUpdate);
    return () => window.removeEventListener("tss-cart-updated", onUpdate);
  }, []);

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalKobo = items.reduce(
    (sum, i) => sum + i.unitPriceKobo * i.quantity,
    0
  );

  if (!loaded) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-24 text-center text-sm text-ink-soft">
        Loading your cart...
      </div>
    );
  }

  return (
    <section className="min-h-[75vh] bg-cream py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
          <div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Continue shopping
            </Link>
            <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Your cart
              {itemCount > 0 && (
                <span className="ml-2 text-lg font-medium text-ink-soft">
                  ({itemCount} {itemCount === 1 ? "item" : "items"})
                </span>
              )}
            </h1>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="mx-auto mt-10 max-w-lg rounded-3xl border border-border bg-white p-10 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-cream-alt text-brand">
              <ShoppingBag className="h-6 w-6" />
            </div>
            <h2 className="mt-4 font-serif text-2xl font-bold text-ink">
              Your cart is empty
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              Browse extensions, kinky braiding hair, and care products to add
              them here.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-brand px-7 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover"
            >
              Browse shop
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start">
            {/* Cart Items */}
            <div className="space-y-3.5 lg:col-span-8">
              {items.map((item) => (
                <div
                  key={item.key}
                  className="flex flex-col gap-4 rounded-3xl border border-border bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    {item.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-20 w-20 shrink-0 rounded-2xl border border-border object-cover object-center"
                      />
                    ) : (
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-border bg-cream-alt text-brand">
                        <ShoppingBag className="h-6 w-6" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="font-serif text-lg font-bold leading-snug text-ink">
                        {item.name}
                      </p>
                      <p className="mt-1 text-sm text-ink-soft">
                        {formatNaira(item.unitPriceKobo)} each
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 border-t border-border pt-3 sm:justify-end sm:border-0 sm:pt-0">
                    <div className="inline-flex items-center rounded-full border border-border bg-cream">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, item.quantity - 1)}
                        className="px-3.5 py-2 text-sm font-bold text-ink hover:text-brand"
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span className="min-w-[2rem] text-center text-sm font-semibold text-ink">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, item.quantity + 1)}
                        className="px-3.5 py-2 text-sm font-bold text-ink hover:text-brand"
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>

                    <p className="min-w-[5.5rem] text-right font-serif text-lg font-bold text-ink">
                      {formatNaira(item.unitPriceKobo * item.quantity)}
                    </p>

                    <button
                      type="button"
                      onClick={() => updateCartQty(item.key, 0)}
                      aria-label={`Remove ${item.name}`}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-soft transition hover:bg-cream-alt hover:text-brand"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Sticky Order Summary */}
            <aside className="lg:sticky lg:top-24 lg:col-span-4">
              <div className="rounded-3xl border border-border bg-brand-deep p-6 text-white sm:p-7">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cream-alt">
                  Order summary
                </p>
                <div className="mt-5 space-y-3 border-b border-white/15 pb-5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-cream-alt">
                      Items ({itemCount})
                    </span>
                    <span className="font-semibold">
                      {formatNaira(totalKobo)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-cream-alt">Pickup / Delivery</span>
                    <span className="text-cream-alt">At checkout</span>
                  </div>
                </div>

                <div className="mt-5 flex items-baseline justify-between">
                  <span className="text-sm font-medium text-cream-alt">
                    Subtotal
                  </span>
                  <span className="font-serif text-2xl font-bold">
                    {formatNaira(totalKobo)}
                  </span>
                </div>

                <Link
                  href="/checkout"
                  className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-cream px-6 py-3 text-sm font-semibold text-brand-deep transition hover:bg-white"
                >
                  Proceed to checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/shop"
                  className="mt-3 block text-center text-xs font-medium text-cream-alt underline underline-offset-4 hover:text-white"
                >
                  Add more items
                </Link>
              </div>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
