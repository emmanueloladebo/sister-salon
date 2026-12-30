import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import {
  ArrowRight,
  Calendar,
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
} from "lucide-react";
import { getCafeMenu, getSettings } from "@/lib/db";
import { formatNaira } from "@/lib/format";

export const metadata: Metadata = {
  title: "TSS Café",
  description:
    "TSS Café, the sit-out lounge at The Salon Sisters NG, No 1 Ayigoro, Lekki. Open every day, 9am to 7pm.",
};

export const dynamic = "force-dynamic";

export default async function CafePage() {
  const [settings, cafe] = await Promise.all([
    getSettings(),
    getCafeMenu(true),
  ]);
  const hasRealMenu = cafe.categories.length > 0 && cafe.items.length > 0;

  return (
    <>
      {/* Editorial Hero */}
      <section className="border-b border-border bg-cream py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="text-xs font-semibold tracking-[0.16em] text-brand uppercase">
            The sit-out lounge
          </p>
          <h1 className="mt-3 font-serif text-4xl font-bold leading-[1.06] tracking-tight text-ink sm:text-6xl">
            Sit back at TSS Café.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
            A calm lounge to grab a drink or a bite before, during, or after
            your salon visit. Open every day right at our Lekki space.
          </p>

          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href={settings.cafeDriveMenuUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-brand px-7 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover"
            >
              Open full Drive menu
              <ExternalLink className="h-4 w-4" />
            </a>
            <a
              href={settings.whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-border bg-white px-7 py-3 text-sm font-medium text-ink transition hover:border-brand hover:text-brand"
            >
              <MessageCircle className="h-4 w-4 text-brand" />
              Ask on WhatsApp
            </a>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-ink-soft">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-brand" />
              {settings.cafeHours}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-brand" />
              {settings.address}
            </span>
          </div>
        </div>
      </section>

      {/* Feature Lounge Photo Band */}
      <section className="border-b border-border bg-cream-alt py-14 sm:py-20">
        <Reveal className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="overflow-hidden rounded-3xl border border-border bg-white p-2 sm:p-3">
            <div className="overflow-hidden rounded-2xl bg-cream-alt">
              <Image
                src="/images/tss-cafe.jpg"
                alt="Guest enjoying a drink at TSS Café sit-out lounge"
                width={1200}
                height={900}
                className="aspect-[4/3] max-h-[420px] w-full object-cover object-center sm:max-h-[560px]"
                priority
              />
            </div>
          </div>
        </Reveal>
      </section>

      {/* Admin-managed Menu Section (No invented sample items) */}
      <section className="bg-cream py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-[0.16em] text-brand uppercase">
              Café Menu
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink sm:text-5xl">
              {hasRealMenu ? "On the menu" : "View our current menu"}
            </h2>
            {!hasRealMenu && (
              <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-base">
                Our digital menu is being updated by the TSS Café team. Use the
                button below to view the current Google Drive menu, or ask us in
                the lounge.
              </p>
            )}
          </div>

          {hasRealMenu && (
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {cafe.categories.map((cat, idx) => {
                const items = cafe.items.filter((i) => i.category_id === cat.id);
                if (items.length === 0) return null;
                return (
                  <Reveal key={cat.id} delay={idx * 90}>
                    <div className="h-full rounded-3xl border border-border bg-white p-7 sm:p-8">
                      <h3 className="font-serif text-2xl font-bold text-ink">
                        {cat.name}
                      </h3>
                      <ul className="mt-6 space-y-3.5">
                        {items.map((item) => (
                          <li
                            key={item.id}
                            className="flex items-baseline justify-between gap-3 border-b border-dashed border-border pb-3 text-sm text-ink-soft last:border-0 last:pb-0"
                          >
                            <div>
                              <p className="font-medium text-ink">{item.name}</p>
                              {item.description && (
                                <p className="mt-0.5 text-xs text-ink-soft">
                                  {item.description}
                                </p>
                              )}
                            </div>
                            <span className="shrink-0 text-xs font-semibold text-brand">
                              {item.price_kobo !== null
                                ? formatNaira(item.price_kobo)
                                : "Complimentary"}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          )}

          <div className="mt-10 text-center">
            <a
              href={settings.cafeDriveMenuUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-border bg-white px-7 py-3 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
            >
              Open current Google Drive menu
              <ExternalLink className="h-4 w-4 text-brand" />
            </a>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-cream-alt py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-border bg-white p-8 sm:p-12 md:flex-row md:items-center">
            <div className="max-w-lg">
              <h2 className="font-serif text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Coming in for hair too?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft sm:text-base">
                Book your salon appointment directly online in under two minutes.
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
                href="/contact"
                className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full border border-border bg-cream px-6 py-3 text-sm font-medium text-ink transition hover:border-brand hover:text-brand"
              >
                Get directions
                <ArrowRight className="h-4 w-4 text-brand" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
