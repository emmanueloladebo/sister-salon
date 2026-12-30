import type { Metadata } from "next";
import Link from "next/link";
import GalleryGrid from "@/components/GalleryGrid";
import InstagramFeed from "@/components/InstagramFeed";
import { ArrowRight, Calendar, Instagram } from "lucide-react";
import { getSettings } from "@/lib/db";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Browse braids, installs, wig services, ponytails, and TSS Café photos from The Salon Sisters NG in Lekki.",
};

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const settings = await getSettings();
  return (
    <>
      <section className="border-b border-border bg-cream py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="text-xs font-semibold tracking-[0.16em] text-brand uppercase">
            Gallery
          </p>
          <h1 className="mt-3 font-serif text-4xl font-bold leading-[1.06] tracking-tight text-ink sm:text-6xl">
            Recent work &amp; lounge.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
            Real styles and moments from{" "}
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-brand underline underline-offset-4"
            >
              {settings.instagramHandle}
            </a>
            . Pick a category below to explore.
          </p>

          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/book"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-brand px-7 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover"
            >
              <Calendar className="h-4 w-4" />
              Book appointment
            </Link>
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-border bg-white px-7 py-3 text-sm font-medium text-ink transition hover:border-brand hover:text-brand"
            >
              <Instagram className="h-4 w-4 text-brand" />
              Follow {settings.instagramHandle}
            </a>
          </div>
        </div>
      </section>

      <InstagramFeed limit={20} />

      <GalleryGrid />

      <section className="border-t border-border bg-cream py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-border bg-cream-alt p-8 sm:p-12 md:flex-row md:items-center">
            <div className="max-w-lg">
              <h2 className="font-serif text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                See a style you love?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft sm:text-base">
                Book your appointment directly online. Find us at{" "}
                {settings.address}.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/book"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover"
              >
                <Calendar className="h-4 w-4" />
                Book appointment
              </Link>
              <Link
                href="/services"
                className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full border border-border bg-white px-6 py-3 text-sm font-medium text-ink transition hover:border-brand hover:text-brand"
              >
                Explore services
                <ArrowRight className="h-4 w-4 text-brand" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
