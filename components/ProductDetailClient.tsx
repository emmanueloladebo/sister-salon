"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ShoppingBag } from "lucide-react";
import { addToCart } from "@/lib/cart";
import { formatNaira } from "@/lib/format";
import type { ProductRecord } from "@/lib/types";

export default function ProductDetailClient({ product }: { product: ProductRecord }) {
  const variants = (product.variants || []).filter((v) => v.active);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    variants[0]?.id ?? null
  );
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const selectedVariant = variants.find((v) => v.id === selectedVariantId) ?? null;
  const priceKobo = selectedVariant ? selectedVariant.price_kobo : product.price_kobo;
  const stock = selectedVariant ? selectedVariant.stock : product.stock;
  const outOfStock = stock !== null && stock <= 0;

  function handleAdd() {
    if (outOfStock) return;
    addToCart({
      productId: product.id,
      variantId: selectedVariant?.id ?? null,
      name: selectedVariant
        ? `${product.name} — ${selectedVariant.name}`
        : product.name,
      unitPriceKobo: priceKobo,
      imageUrl: product.image_urls[0] ?? null,
      quantity: qty,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  }

  return (
    <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
      <div className="lg:col-span-6">
        <div className="overflow-hidden rounded-3xl border border-border bg-white p-2.5">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-cream-alt">
            {product.image_urls[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.image_urls[0]}
                alt={product.name}
                className="h-full w-full object-cover object-center"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-ink-soft">
                {product.category}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="lg:col-span-6">
        <p className="text-xs font-semibold tracking-wider text-brand uppercase">
          {product.category}
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-ink sm:text-5xl">
          {product.name}
        </h1>
        <p className="mt-3 text-2xl font-bold text-brand">
          {formatNaira(priceKobo)}
        </p>
        {product.description && (
          <p className="mt-4 text-sm leading-relaxed text-ink-soft sm:text-base">
            {product.description}
          </p>
        )}

        {variants.length > 0 && (
          <div className="mt-6">
            <p className="mb-2 text-xs font-semibold tracking-wider text-ink uppercase">
              Options
            </p>
            <div className="flex flex-wrap gap-2">
              {variants.map((v) => {
                const active = v.id === selectedVariantId;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantId(v.id)}
                    className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                      active
                        ? "border-brand bg-brand text-white"
                        : "border-border bg-white text-ink hover:border-brand"
                    }`}
                  >
                    {v.name} · {formatNaira(v.price_kobo)}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-6 flex items-center gap-4">
          <div className="inline-flex items-center rounded-full border border-border bg-white">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="px-4 py-2 text-sm font-bold text-ink"
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span className="min-w-[2rem] text-center text-sm font-semibold">
              {qty}
            </span>
            <button
              type="button"
              onClick={() =>
                setQty((q) => (stock !== null ? Math.min(stock, q + 1) : q + 1))
              }
              className="px-4 py-2 text-sm font-bold text-ink"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
          {stock !== null && (
            <span className="text-xs text-ink-soft">
              {outOfStock ? "Out of stock" : `${stock} in stock`}
            </span>
          )}
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            disabled={outOfStock}
            onClick={handleAdd}
            className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-brand px-7 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover disabled:opacity-50"
          >
            {added ? (
              <>
                <Check className="h-4 w-4" />
                Added to cart
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" />
                {outOfStock ? "Out of stock" : "Add to cart"}
              </>
            )}
          </button>
          <Link
            href="/cart"
            className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-border bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
          >
            Go to cart
          </Link>
        </div>
      </div>
    </div>
  );
}
