import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle, ShoppingBag } from "lucide-react";
import { getSettings, listProducts } from "@/lib/db";
import { formatNaira } from "@/lib/format";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Shop extensions, kinky braiding hair, and hair care products at The Salon Sisters NG, Lekki.",
};

export const dynamic = "force-dynamic";

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const [products, settings] = await Promise.all([
    listProducts(true),
    getSettings(),
  ]);

  const categories = Array.from(new Set(products.map((p) => p.category)));
  const activeCat = category || "All";
  const visible =
    activeCat === "All"
      ? products
      : products.filter((p) => p.category === activeCat);

  return (
    <>
      <section className="border-b border-border bg-cream py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="text-xs font-semibold tracking-[0.16em] text-brand uppercase">
            Product Store
          </p>
          <h1 className="mt-3 font-serif text-4xl font-bold leading-[1.06] tracking-tight text-ink sm:text-6xl">
            Extensions &amp; hair care.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
            Quality extensions, kinky braiding hair for men and women, and hair
            care essentials from The Salon Sisters NG.
          </p>
          <div className="mt-8 flex justify-center">
            <Link
              href="/cart"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-border bg-white px-6 py-2.5 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
            >
              <ShoppingBag className="h-4 w-4 text-brand" />
              View cart
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-cream-alt py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          {categories.length > 0 && (
            <div className="mb-8 flex flex-wrap justify-center gap-2">
              {["All", ...categories].map((cat) => (
                <Link
                  key={cat}
                  href={cat === "All" ? "/shop" : `/shop?category=${encodeURIComponent(cat)}`}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition sm:text-sm ${
                    activeCat === cat
                      ? "bg-brand text-white"
                      : "border border-border bg-white text-ink-soft hover:border-brand hover:text-brand"
                  }`}
                >
                  {cat}
                </Link>
              ))}
            </div>
          )}

          {visible.length === 0 ? (
            <div className="mx-auto max-w-xl rounded-3xl border border-border bg-white p-10 text-center">
              <ShoppingBag className="mx-auto h-10 w-10 text-brand" />
              <h2 className="mt-4 font-serif text-2xl font-bold text-ink">
                New stock dropping soon
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                Our product catalogue is being uploaded. In the meantime, ask us
                directly on WhatsApp about extensions and kinky braiding hair
                available in the salon.
              </p>
              <a
                href={settings.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover"
              >
                <MessageCircle className="h-4 w-4" />
                Ask on WhatsApp ({settings.whatsapp})
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((product) => {
                const hasVariants =
                  Boolean(product.variants && product.variants.length > 0);
                const outOfStock =
                  product.stock !== null && product.stock <= 0 && !hasVariants;
                const lowStock =
                  !outOfStock &&
                  product.stock !== null &&
                  product.stock > 0 &&
                  product.stock <= 5;
                return (
                  <Link
                    key={product.id}
                    href={`/shop/${product.slug}`}
                    className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-white transition-colors hover:border-brand/60"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream-alt">
                      {product.image_urls[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={product.image_urls[0]}
                          alt={product.name}
                          className="h-full w-full object-cover object-center transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs font-medium text-ink-soft">
                          {product.category}
                        </div>
                      )}
                      <span className="absolute left-3.5 top-3.5 rounded-full bg-white/95 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-brand">
                        {product.category}
                      </span>
                      {outOfStock && (
                        <span className="absolute right-3.5 top-3.5 rounded-full bg-brand-deep px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
                          Out of stock
                        </span>
                      )}
                      {lowStock && (
                        <span className="absolute right-3.5 top-3.5 rounded-full bg-cream px-3 py-1 text-[10px] font-semibold text-brand">
                          Only {product.stock} left
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-5">
                      <div>
                        <h2 className="font-serif text-xl font-bold leading-snug text-ink group-hover:text-brand">
                          {product.name}
                        </h2>
                        {product.description && (
                          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-soft">
                            {product.description}
                          </p>
                        )}
                      </div>

                      <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
                        <span className="font-serif text-xl font-bold text-ink">
                          {formatNaira(product.price_kobo)}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                            outOfStock
                              ? "border border-border bg-cream text-ink-soft"
                              : "bg-brand text-white group-hover:bg-brand-hover"
                          }`}
                        >
                          {outOfStock ? "View item" : "Shop now"}
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
