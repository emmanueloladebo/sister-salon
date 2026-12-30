"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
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

  const totalKobo = items.reduce(
    (sum, i) => sum + i.unitPriceKobo * i.quantity,
    0
  );

  if (!loaded) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center text-sm text-ink-soft">
        Loading cart...
      </div>
    );
  }

  return (
    <section className="min-h-[70vh] bg-cream py-14 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <h1 className="font-serif text-3xl font-bold text-ink sm:text-4xl">
          Your cart
        </h1>

        {items.length === 0 ? (
          <div className="mt-8 rounded-3xl border border-border bg-white p-10 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-brand" />
            <p className="mt-3 text-sm text-ink-soft">Your cart is empty.</p>
            <Link
              href="/shop"
              className="mt-6 inline-flex min-h-[46px] items-center rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white"
            >
              Browse shop
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-6">
            <div className="divide-y divide-border rounded-3xl border border-border bg-white">
              {items.map((item) => (
                <div
                  key={item.key}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-serif text-lg font-bold text-ink">
                      {item.name}
                    </p>
                    <p className="text-sm text-ink-soft">
                      {formatNaira(item.unitPriceKobo)} each
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="inline-flex items-center rounded-full border border-border bg-cream">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, item.quantity - 1)}
                        className="px-3.5 py-1.5 text-sm font-bold"
                      >
                        −
                      </button>
                      <span className="min-w-[1.8rem] text-center text-sm font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.key, item.quantity + 1)}
                        className="px-3.5 py-1.5 text-sm font-bold"
                      >
                        +
                      </button>
                    </div>
                    <p className="min-w-[5rem] text-right text-sm font-semibold text-ink">
                      {formatNaira(item.unitPriceKobo * item.quantity)}
                    </p>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.key, 0)}
                      aria-label="Remove item"
                      className="text-ink-soft hover:text-brand"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col justify-between gap-4 rounded-3xl border border-border bg-cream-alt p-6 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold tracking-wider text-ink-soft uppercase">
                  Subtotal
                </p>
                <p className="font-serif text-2xl font-bold text-ink">
                  {formatNaira(totalKobo)}
                </p>
              </div>
              <Link
                href="/checkout"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-brand px-7 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover"
              >
                Proceed to checkout
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
