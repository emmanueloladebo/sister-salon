import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import ServiceNav from "@/components/ServiceNav";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Clock,
  MapPin,
  MessageCircle,
} from "lucide-react";
import { SERVICES, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Explore healthy hair care, installs, wig services, sew-ins, braids, and ponytails at The Salon Sisters NG in Lekki. Open 24 hours.",
};

export default function ServicesPage() {
  return (
    <>
      {/* Editorial Hero */}
      <section className="border-b border-border bg-cream py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="text-xs font-semibold tracking-[0.16em] text-brand uppercase">
            Salon Services
          </p>
          <h1 className="mt-3 font-serif text-4xl font-bold leading-[1.06] tracking-tight text-ink sm:text-6xl">
            Hair care and styling, around the clock.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
            Every appointment is booked directly on KindlyBook so you can pick a
            time that fits your day — morning, afternoon, or late night.
          </p>

          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href={SITE.bookingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-brand px-7 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover"
            >
              <Calendar className="h-4 w-4" />
              Book on KindlyBook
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
              Open 24 hours daily
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-brand" />
              {SITE.address}
            </span>
          </div>
        </div>
      </section>

      {/* Sticky Category Jump Bar */}
      <ServiceNav />

      {/* Full-Width Alternating Showcase Bands */}
      <div>
        {SERVICES.map((service, index) => {
          const isAlt = index % 2 === 1;
          return (
            <section
              key={service.id}
              id={service.id}
              className={`scroll-mt-32 border-b border-border py-16 sm:py-24 ${
                isAlt ? "bg-cream-alt" : "bg-cream"
              }`}
            >
              <Reveal className="mx-auto max-w-6xl px-4 sm:px-6">
                <article className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
                  <div
                    className={`lg:col-span-6 ${isAlt ? "lg:order-2" : ""}`}
                  >
                    <div className="overflow-hidden rounded-3xl border border-border bg-white p-2 sm:p-2.5">
                      <div className="overflow-hidden rounded-2xl bg-cream-alt">
                        <Image
                          src={service.image}
                          alt={service.alt}
                          width={760}
                          height={640}
                          className="aspect-[4/3] w-full object-cover object-center sm:aspect-[5/4]"
                        />
                      </div>
                    </div>
                  </div>

                  <div
                    className={`lg:col-span-6 ${isAlt ? "lg:order-1" : ""}`}
                  >
                    <h2 className="font-serif text-3xl font-bold tracking-tight text-ink sm:text-5xl">
                      {service.name}
                    </h2>
                    <p className="mt-4 max-w-lg text-base leading-relaxed text-ink-soft sm:text-lg">
                      {service.detail}
                    </p>

                    <div className="mt-6 border-t border-border pt-5 text-xs text-ink-soft sm:text-sm">
                      <p>{SITE.salonHours}</p>
                      <p className="mt-1">
                        Prices are listed on KindlyBook or confirmed on
                        WhatsApp.
                      </p>
                    </div>

                    <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                      <a
                        href={SITE.bookingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-brand px-7 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover"
                      >
                        Book {service.name}
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                      <a
                        href={SITE.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full border border-border bg-white px-6 py-3 text-sm font-medium text-ink transition hover:border-brand hover:text-brand"
                      >
                        Ask about price
                      </a>
                    </div>
                  </div>
                </article>
              </Reveal>
            </section>
          );
        })}
      </div>

      {/* Calm Closing CTA Band */}
      <section className="bg-cream py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-border bg-cream-alt p-8 sm:p-12 md:flex-row md:items-center">
            <div className="max-w-lg">
              <h2 className="font-serif text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Not sure which service to pick?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft sm:text-base">
                Send a photo or quick message on WhatsApp and we will guide you
                before you book.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <a
                href={SITE.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp {SITE.phoneDisplay}
              </a>
              <Link
                href="/gallery"
                className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full border border-border bg-white px-6 py-3 text-sm font-medium text-ink transition hover:border-brand hover:text-brand"
              >
                View gallery
                <ArrowRight className="h-4 w-4 text-brand" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
