import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getProductBySlug } from "@/lib/db";
import ProductDetailClient from "@/components/ProductDetailClient";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product || !product.active) notFound();

  return (
    <section className="bg-cream py-12 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Link
          href="/shop"
          className="mb-8 inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-brand"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to shop
        </Link>
        <ProductDetailClient product={product} />
      </div>
    </section>
  );
}
