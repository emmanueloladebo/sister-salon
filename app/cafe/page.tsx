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
import { CAFE_MENU_PLACEHOLDERS, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "TSS Café",
  description:
    "TSS Café, the sit-out lounge at The Salon Sisters NG, No 1, Ayinde Goroso, Lekki. Open every day, 9am to 7pm.",
};

export default function CafePage() {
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
              href={SITE.cafeMenuUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-brand px-7 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover"
            >
              Open full Drive menu
              <ExternalLink className="h-4 w-4" />
            </a>
            <a
              href={SITE.whatsappUrl}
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
              {SITE.cafeHours}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-brand" />
              {SITE.address}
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

      {/* Menu Board (Clearly Marked Placeholders) */}
      <section className="bg-cream py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold tracking-[0.16em] text-brand uppercase">
              Café Menu
            </p>
            <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink sm:text-5xl">
              Menu preview
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-base">
              The items below are sample demo entries ready to be swapped with
              the official TSS Café menu and prices. You can open the current
              Google Drive menu anytime.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {CAFE_MENU_PLACEHOLDERS.map((section, idx) => (
              <Reveal key={section.title} delay={idx * 90}>
                <div className="h-full rounded-3xl border border-border bg-white p-7 sm:p-8">
                  <h3 className="font-serif text-2xl font-bold text-ink">
                    {section.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-ink-soft">
                    {section.description}
                  </p>

                  <ul className="mt-7 space-y-3.5">
                    {section.rows.map((row) => (
                      <li
                        key={row.name}
                        className="flex items-baseline justify-between gap-3 border-b border-dashed border-border pb-3 text-sm text-ink-soft last:border-0 last:pb-0"
                      >
                        <span>{row.name}</span>
                        <span className="shrink-0 text-xs font-semibold text-ink">
                          {row.price}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-10 text-center">
            <a
              href={SITE.cafeMenuUrl}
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

      {/* Calm Closing CTA Band */}
      <section className="border-t border-border bg-cream-alt py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-border bg-white p-8 sm:p-12 md:flex-row md:items-center">
            <div className="max-w-lg">
              <h2 className="font-serif text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Coming in for hair too?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft sm:text-base">
                Book your salon appointment directly on KindlyBook. The hair
                salon is open 24 hours.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <a
                href={SITE.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover"
              >
                <Calendar className="h-4 w-4" />
                Book salon slot
              </a>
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
