import type { Metadata } from "next";
import Link from "next/link";
import ContactForm from "@/components/ContactForm";
import NewsletterSignup from "@/components/NewsletterSignup";
import Reveal from "@/components/Reveal";
import {
  ArrowUpRight,
  Calendar,
  Clock,
  Instagram,
  MapPin,
  MessageCircle,
} from "lucide-react";
import { getSettings } from "@/lib/db";
import { formatSalonHoursSummary } from "@/lib/format";

export const metadata: Metadata = {
  title: "Contact & Visit",
  description:
    "Visit The Salon Sisters NG and TSS Café at No 1 Ayigoro, Lekki. WhatsApp 09164341090.",
};

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const settings = await getSettings();
  const salonHoursText = formatSalonHoursSummary(
    settings.open24Hours,
    settings.walkInHours
  );
  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(settings.mapQuery)}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
  const mapLinkUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.mapQuery)}`;

  return (
    <>
      <section className="border-b border-border bg-cream py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="text-xs font-semibold tracking-[0.16em] text-brand uppercase">
            Contact &amp; Visit
          </p>
          <h1 className="mt-3 font-serif text-4xl font-bold leading-[1.06] tracking-tight text-ink sm:text-6xl">
            Visit us in Lekki.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-ink-soft sm:text-lg">
            Find us at {settings.address}. Book online, message us on WhatsApp,
            or drop a note below.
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
              href={settings.whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-border bg-white px-7 py-3 text-sm font-medium text-ink transition hover:border-brand hover:text-brand"
            >
              <MessageCircle className="h-4 w-4 text-brand" />
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-cream-alt py-14 sm:py-16">
        <div className="mx-auto grid max-w-6xl gap-5 px-4 sm:grid-cols-3 sm:px-6">
          <div className="rounded-3xl border border-border bg-white p-7">
            <MapPin className="h-5 w-5 text-brand" />
            <h2 className="mt-4 font-serif text-xl font-bold text-ink">
              Address
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
              {settings.address}
            </p>
            <a
              href={mapLinkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand underline underline-offset-4 transition hover:text-ink"
            >
              Open in Google Maps
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="rounded-3xl border border-border bg-white p-7">
            <Clock className="h-5 w-5 text-brand" />
            <h2 className="mt-4 font-serif text-xl font-bold text-ink">
              Opening hours
            </h2>
            <p className="mt-1.5 text-sm text-ink-soft">
              <span className="font-medium text-ink">Salon:</span>{" "}
              {salonHoursText}
            </p>
            <p className="mt-1 text-sm text-ink-soft">
              <span className="font-medium text-ink">TSS Café:</span>{" "}
              {settings.cafeHours}
            </p>
          </div>

          <div className="rounded-3xl border border-border bg-white p-7">
            <MessageCircle className="h-5 w-5 text-brand" />
            <h2 className="mt-4 font-serif text-xl font-bold text-ink">
              Reach us
            </h2>
            <div className="mt-1.5 space-y-1.5 text-sm">
              <p>
                <a
                  href={settings.whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-ink underline underline-offset-4 transition hover:text-brand"
                >
                  WhatsApp: {settings.whatsapp}
                </a>
              </p>
              <p>
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-ink-soft transition hover:text-brand"
                >
                  <Instagram className="h-3.5 w-3.5 text-brand" />
                  {settings.instagramHandle}
                </a>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-cream py-16 sm:py-24">
        <Reveal className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6">
              <div className="h-full rounded-3xl border border-border bg-white p-7 sm:p-10">
                <h2 className="font-serif text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  Send us a message
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  Have a question about a hair service, wig drop-off, product
                  order, or TSS Café? Send a quick note here.
                </p>

                <div className="mt-7">
                  <ContactForm />
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full overflow-hidden rounded-3xl border border-border bg-white p-2 sm:p-3">
                <div className="h-full min-h-[340px] overflow-hidden rounded-2xl bg-cream-alt sm:min-h-[460px]">
                  <iframe
                    title={`${settings.address} — Google Maps`}
                    src={mapEmbedUrl}
                    className="h-full min-h-[340px] w-full border-0 sm:min-h-[460px]"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="border-t border-border bg-cream-alt py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-8 rounded-3xl border border-border bg-white p-8 sm:p-12 lg:flex-row lg:items-center">
            <div className="max-w-lg">
              <p className="text-xs font-semibold tracking-wider text-brand uppercase">
                Stay in the loop
              </p>
              <h2 className="mt-1.5 font-serif text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Join our email list
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                Hear about new styles, TSS Café updates, and holiday promos. No
                spam.
              </p>
            </div>
            <NewsletterSignup />
          </div>
        </div>
      </section>
    </>
  );
}
