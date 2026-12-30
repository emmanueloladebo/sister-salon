import Link from "next/link";
import Image from "next/image";
import Reveal from "@/components/Reveal";
import NewsletterSignup from "@/components/NewsletterSignup";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Clock,
  Coffee,
  ExternalLink,
  Instagram,
  MapPin,
  MessageCircle,
} from "lucide-react";
import { FAQS, GALLERY_ITEMS } from "@/lib/site";
import { getCafeMenu, getSettings, listServices } from "@/lib/db";
import { formatDuration, formatNaira, formatSalonHoursSummary } from "@/lib/format";

export const dynamic = "force-dynamic";

const STEPS = [
  {
    title: "Pick your service",
    note: "Browse our hair services, durations, and available stylists online.",
  },
  {
    title: "Choose your time",
    note: "See real open slots and book in under two minutes — no account needed.",
  },
  {
    title: "Come in & relax",
    note: "Visit us in Lekki and enjoy the TSS Café sit-out lounge during your stay.",
  },
];

export default async function Home() {
  const [settings, services, cafe] = await Promise.all([
    getSettings(),
    listServices(true),
    getCafeMenu(true),
  ]);

  const salonHoursText = formatSalonHoursSummary(
    settings.open24Hours,
    settings.walkInHours
  );
  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(settings.mapQuery)}&t=&z=16&ie=UTF8&iwloc=&output=embed`;

  return (
    <>
      {settings.announcementText && (
        <div className="bg-brand px-4 py-2 text-center text-xs font-medium text-white">
          {settings.announcementText}
        </div>
      )}

      {/* Hero */}
      <section className="bg-cream pb-16 pt-10 sm:pb-24 sm:pt-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <p
                className="hero-rise inline-flex items-center gap-2 rounded-full border border-border bg-cream-alt px-3.5 py-1.5 text-xs font-medium text-brand"
                style={{ animationDelay: "60ms" }}
              >
                <span className="h-2 w-2 rounded-full bg-brand" />
                {settings.open24Hours ? "Open 24 hours · " : ""}
                {settings.address}
              </p>

              <h1
                className="hero-rise mt-5 font-serif text-4xl font-bold leading-[1.06] tracking-tight text-ink sm:text-5xl lg:text-6xl"
                style={{ animationDelay: "140ms" }}
              >
                Hair salon and <span className="text-brand">café</span>, all in
                one place.
              </h1>

              <p
                className="hero-rise mt-5 max-w-md text-base leading-relaxed text-ink-soft"
                style={{ animationDelay: "220ms" }}
              >
                {settings.brandLine} Healthy hair, installs, wigs, braids, and
                the TSS Café sit-out lounge in Lekki. Book straight online in
                under two minutes.
              </p>

              <div
                className="hero-rise mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
                style={{ animationDelay: "300ms" }}
              >
                <Link
                  href="/book"
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover sm:w-auto"
                >
                  <Calendar className="h-4 w-4" />
                  Book appointment
                </Link>
                <Link
                  href="/cafe"
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-full border border-border bg-white px-6 py-3 text-sm font-medium text-ink transition hover:border-brand hover:text-brand sm:w-auto"
                >
                  <Coffee className="h-4 w-4 text-brand" />
                  Explore TSS Café
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative">
                <div
                  className="hero-image-settle overflow-hidden rounded-2xl border border-border bg-cream-alt"
                  style={{ animationDelay: "160ms" }}
                >
                  <Image
                    src="/images/braids-wavy.jpg"
                    alt="Cornrow braids into wavy lengths at The Salon Sisters NG"
                    width={680}
                    height={760}
                    className="aspect-[4/5] max-h-[540px] w-full object-cover object-center"
                    priority
                  />
                </div>
                <div
                  className="hero-rise hidden w-40 overflow-hidden rounded-xl border-4 border-cream bg-cream-alt shadow-lg sm:block sm:absolute sm:-bottom-6 sm:-left-6"
                  style={{ animationDelay: "360ms" }}
                >
                  <Image
                    src="/images/tss-cafe.jpg"
                    alt="Guest enjoying a drink at TSS Café"
                    width={220}
                    height={260}
                    className="aspect-[4/5] w-full object-cover object-center"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Overview */}
      <section className="border-t border-border bg-cream-alt py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 border-b border-border pb-8 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wider text-brand uppercase">
                Salon Services
              </p>
              <h2 className="mt-1.5 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Everything for your hair
              </h2>
              <p className="mt-2 max-w-md text-sm text-ink-soft">
                Choose a service to view details or book directly online.
              </p>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand underline underline-offset-4 transition hover:text-ink"
            >
              View all services
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {services.slice(0, 6).map((service, index) => (
              <Reveal key={service.id} delay={(index % 3) * 90}>
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white p-3 transition duration-300 hover:border-brand/50">
                  <Link
                    href={`/services#${service.slug}`}
                    className="block overflow-hidden rounded-xl bg-cream-alt"
                  >
                    <Image
                      src={service.image_url || "/images/braids-heart.jpg"}
                      alt={service.name}
                      width={500}
                      height={380}
                      className="aspect-[4/3] w-full object-cover object-center transition duration-500 ease-out group-hover:scale-105"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col px-2 pb-2 pt-4">
                    <Link href={`/services#${service.slug}`}>
                      <h3 className="font-serif text-xl font-bold text-ink transition group-hover:text-brand">
                        {service.name}
                      </h3>
                    </Link>
                    <p className="mt-1 flex-1 text-sm leading-relaxed text-ink-soft">
                      {service.description}
                    </p>
                    <p className="mt-2 text-xs text-ink-soft">
                      {formatDuration(service.duration_minutes)} ·{" "}
                      <span className="font-semibold text-ink">
                        {formatNaira(service.price_kobo)}
                      </span>
                    </p>
                    <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-xs font-semibold">
                      <Link
                        href={`/book?service=${encodeURIComponent(service.slug)}`}
                        className="inline-flex items-center gap-1 text-brand transition hover:text-ink"
                      >
                        Book now
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        href={`/services#${service.slug}`}
                        className="text-ink-soft transition hover:text-brand"
                      >
                        Details
                      </Link>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* How Booking Works */}
      <section className="border-t border-border bg-cream py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-xl">
            <p className="text-xs font-semibold tracking-wider text-brand uppercase">
              Simple Process
            </p>
            <h2 className="mt-1.5 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              How booking works
            </h2>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-3 md:gap-10">
            {STEPS.map((step, index) => (
              <Reveal key={step.title} delay={index * 90}>
                <div className="border-t-2 border-brand/25 pt-5">
                  <h3 className="font-serif text-xl font-bold text-ink">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                    {step.note}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* TSS Café — Light Editorial Feature (No invented menu items) */}
      <section className="border-t border-border bg-cream-alt py-16 sm:py-24">
        <Reveal className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-border bg-white">
                <Image
                  src="/images/tss-cafe.jpg"
                  alt="Guest enjoying a drink at TSS Café sit-out lounge"
                  width={900}
                  height={1100}
                  className="aspect-[4/5] max-h-[380px] w-full object-cover object-center sm:max-h-[500px] lg:max-h-none"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-brand uppercase">
                <Coffee className="h-3.5 w-3.5" />
                The sit-out lounge
              </p>
              <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                TSS Café
              </h2>
              <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium text-brand">
                <Clock className="h-4 w-4" />
                {settings.cafeHours}
              </p>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-soft sm:text-base">
                Sit back and enjoy the café lounge while you wait or after your
                appointment.
              </p>

              {cafe.categories.length > 0 && cafe.items.length > 0 ? (
                <div className="mt-8 rounded-2xl border border-border bg-white p-6 sm:p-7">
                  <div className="grid gap-7 sm:grid-cols-2">
                    {cafe.categories.slice(0, 2).map((cat) => {
                      const catItems = cafe.items.filter(
                        (i) => i.category_id === cat.id
                      );
                      if (catItems.length === 0) return null;
                      return (
                        <div key={cat.id}>
                          <h3 className="text-xs font-semibold tracking-wider text-brand uppercase">
                            {cat.name}
                          </h3>
                          <ul className="mt-3 space-y-2.5">
                            {catItems.slice(0, 4).map((item) => (
                              <li
                                key={item.id}
                                className="flex items-baseline justify-between gap-3 border-b border-dashed border-border pb-2 text-sm text-ink-soft"
                              >
                                <span>{item.name}</span>
                                <span className="shrink-0 text-xs font-semibold text-ink">
                                  {item.price_kobo !== null
                                    ? formatNaira(item.price_kobo)
                                    : "In-store"}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="mt-6 rounded-2xl border border-border bg-white p-6 text-sm text-ink-soft">
                  Our updated menu is available in the lounge or via our current
                  Google Drive menu link below.
                </div>
              )}

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link
                  href="/cafe"
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover sm:w-auto"
                >
                  Visit TSS Café page
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <a
                  href={settings.cafeDriveMenuUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-border bg-white px-6 py-3 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand sm:w-auto"
                >
                  Open Drive menu
                  <ExternalLink className="h-3.5 w-3.5 text-brand" />
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Recent Work Gallery Preview */}
      <section className="border-t border-border bg-cream py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wider text-brand uppercase">
                From Instagram
              </p>
              <h2 className="mt-1.5 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Recent work
              </h2>
              <p className="mt-1.5 text-sm text-ink-soft">
                A look at recent styles from{" "}
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-ink underline underline-offset-4 hover:text-brand"
                >
                  {settings.instagramHandle}
                </a>
              </p>
            </div>
            <Link
              href="/gallery"
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-4 py-2 text-sm font-medium text-ink transition hover:border-brand hover:text-brand"
            >
              View full gallery
              <ArrowRight className="h-4 w-4 text-brand" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {GALLERY_ITEMS.slice(0, 4).map((item, index) => (
              <Reveal key={item.src} delay={index * 80}>
                <Link
                  href="/gallery"
                  className="group block overflow-hidden rounded-xl border border-border bg-white"
                >
                  <Image
                    src={item.src}
                    alt={item.alt}
                    width={420}
                    height={500}
                    className="aspect-[4/5] w-full object-cover object-center transition duration-500 ease-out group-hover:scale-105"
                  />
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Good to know — Open Magazine Grid */}
      <section className="border-t border-border bg-cream-alt py-16 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 border-b border-border pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold tracking-wider text-brand uppercase">
                Good to know
              </p>
              <h2 className="mt-1.5 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Before you visit
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-ink-soft">
              A quick rundown on hours, booking, and directions. Still have a
              question?{" "}
              <a
                href={settings.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-brand underline underline-offset-4 transition hover:text-ink"
              >
                Ask on WhatsApp
              </a>
              .
            </p>
          </div>

          <div className="mt-10 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {FAQS.map((faq) => (
              <div key={faq.question}>
                <h3 className="font-serif text-lg font-bold leading-snug text-ink">
                  {faq.question}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Band */}
      <section className="border-t border-border bg-cream py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal>
            <div className="flex flex-col justify-between gap-8 rounded-2xl border border-border bg-cream-alt p-7 sm:p-10 lg:flex-row lg:items-center">
              <div className="max-w-lg">
                <p className="text-xs font-semibold tracking-wider text-brand uppercase">
                  Stay in the loop
                </p>
                <h2 className="mt-1.5 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                  Get updates straight to your inbox
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">
                  Join the list for new hair styles, TSS Café updates, and
                  holiday promos. We only email when there is something worth
                  sharing.
                </p>
              </div>

              <NewsletterSignup />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Visit & Google Maps */}
      <section className="border-t border-border bg-cream-alt py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold tracking-wider text-brand uppercase">
                Visit Us
              </p>
              <h2 className="mt-1.5 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Find us in Lekki
              </h2>

              <div className="mt-6 space-y-4 text-sm text-ink-soft">
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <div>
                    <p className="font-semibold text-ink">Opening hours</p>
                    <p>
                      {salonHoursText}. TSS Café: {settings.cafeHours}.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <div>
                    <p className="font-semibold text-ink">{settings.address}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <div>
                    <a
                      href={settings.whatsappLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-ink underline underline-offset-4 transition hover:text-brand"
                    >
                      WhatsApp: {settings.whatsapp}
                    </a>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link
                  href="/book"
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover sm:w-auto"
                >
                  <Calendar className="h-4 w-4" />
                  Book appointment
                </Link>
                <a
                  href={settings.whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-border bg-white px-5 py-3 text-sm font-medium text-ink transition hover:border-brand hover:text-brand sm:w-auto"
                >
                  <MessageCircle className="h-4 w-4 text-brand" />
                  WhatsApp
                </a>
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full border border-border bg-white px-5 py-3 text-sm font-medium text-ink transition hover:border-brand hover:text-brand sm:w-auto"
                >
                  <Instagram className="h-4 w-4 text-brand" />
                  Instagram
                </a>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-border bg-white lg:col-span-7">
              <iframe
                title={`${settings.address} — Google Maps`}
                src={mapEmbedUrl}
                className="h-80 w-full border-0 sm:h-96"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
