import Image from "next/image";
import Reveal from "@/components/Reveal";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Clock,
  ExternalLink,
  Instagram,
  MapPin,
  MessageCircle,
} from "lucide-react";

const BOOKING_URL = "https://kindlybook.me/TheSalonSistersNG";
const INSTAGRAM_URL = "https://www.instagram.com/thesalonsisters.ng/";
const CAFE_MENU_URL =
  "https://drive.google.com/file/d/1mm-DtyLkcV_wupSlfhmmjLevwmGcylFM/view?usp=drivesdk";
const WHATSAPP_URL = "https://wa.me/2349164341090";

const services = [
  {
    name: "Healthy Hair",
    note: "Care and treatments focused on keeping your natural hair neat and strong.",
    image: "/images/ponytail-sleek.jpg",
    alt: "Sleek straight ponytail at The Salon Sisters NG",
  },
  {
    name: "Installs",
    note: "Clean, flat lace installs styled to fit your face and last through the week.",
    image: "/images/install-straight.jpg",
    alt: "Sleek center-part install at The Salon Sisters NG",
  },
  {
    name: "Wig Services",
    note: "Wig prep, styling, and refresh done carefully inside the salon.",
    image: "/images/wig-bob.jpg",
    alt: "Chocolate-brown wavy bob wig install at The Salon Sisters NG",
  },
  {
    name: "Sew-In",
    note: "Secure, smooth sew-ins built for comfort and a neat everyday finish.",
    image: "/images/install-ginger.jpg",
    alt: "Copper-ginger body-wave lace frontal install at The Salon Sisters NG",
  },
  {
    name: "Braids",
    note: "Neat stitch braids, cornrows, and braided updos for adults and kids.",
    image: "/images/braids-heart.jpg",
    alt: "Heart-parted cornrow braids into a curly bun at The Salon Sisters NG",
  },
  {
    name: "Ponytail",
    note: "Sleek high or low ponytails, straight or curled, ready for any outing.",
    image: "/images/ponytail-holiday.jpg",
    alt: "High sleek curled ponytail at The Salon Sisters NG",
  },
];

const cafeSections = [
  {
    title: "Drinks",
    rows: [
      "Item from your real café menu",
      "Item from your real café menu",
      "Item from your real café menu",
    ],
  },
  {
    title: "Food & Light Bites",
    rows: [
      "Item from your real café menu",
      "Item from your real café menu",
      "Item from your real café menu",
    ],
  },
];

const gallery = [
  {
    src: "/images/braids-wavy.jpg",
    alt: "Side-parted cornrow braids into wavy lengths",
  },
  {
    src: "/images/braids-updo.jpg",
    alt: "Side-parted sleek braided updo",
  },
  {
    src: "/images/wig-bob.jpg",
    alt: "Chocolate-brown wavy bob wig install",
  },
  {
    src: "/images/install-ginger.jpg",
    alt: "Copper-ginger body-wave lace frontal install",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-cream pb-20 text-espresso md:pb-0">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-sand-dark bg-cream/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <a href="#" className="flex items-center">
            <Image
              src="/images/salon-sisters-logo-cropped.png"
              alt="Salon Sisters — Hair Salon and Cafe Experience"
              width={919}
              height={165}
              className="h-6 w-auto object-contain mix-blend-multiply sm:h-7"
              priority
            />
          </a>

          <nav className="hidden items-center gap-7 text-sm font-medium text-espresso-soft md:flex">
            <a href="#services" className="transition hover:text-espresso">
              Services
            </a>
            <a href="#cafe" className="transition hover:text-espresso">
              TSS Café
            </a>
            <a href="#work" className="transition hover:text-espresso">
              Work
            </a>
            <a href="#visit" className="transition hover:text-espresso">
              Visit
            </a>
          </nav>

          <a
            href={BOOKING_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-espresso px-4 py-2 text-xs font-semibold text-cream transition hover:bg-espresso-soft sm:px-5 sm:py-2.5 sm:text-sm"
          >
            Book appointment
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </header>

      {/* Hero — Asymmetric Editorial Split */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pb-24 sm:pt-14">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <p
              className="hero-rise inline-flex items-center gap-2 text-xs font-medium text-cocoa sm:text-sm"
              style={{ animationDelay: "60ms" }}
            >
              <span className="h-2 w-2 rounded-full bg-emerald-600" />
              Open 24 hours in Lekki Phase 1, Lagos
            </p>

            <h1
              className="hero-rise mt-4 font-serif text-4xl font-bold leading-[1.06] tracking-tight text-espresso sm:text-5xl lg:text-6xl"
              style={{ animationDelay: "140ms" }}
            >
              Hair salon and café, open day and night.
            </h1>

            <p
              className="hero-rise mt-5 max-w-md text-base leading-relaxed text-cocoa"
              style={{ animationDelay: "220ms" }}
            >
              Services, the café menu, and booking in one simple place. Your
              appointment still goes straight through KindlyBook, just like
              before.
            </p>

            <div
              className="hero-rise mt-8 flex flex-wrap items-center gap-3"
              style={{ animationDelay: "300ms" }}
            >
              <a
                href={BOOKING_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-espresso px-6 py-3 text-sm font-semibold text-cream transition hover:bg-espresso-soft"
              >
                <Calendar className="h-4 w-4" />
                Book on KindlyBook
              </a>
              <a
                href="#cafe"
                className="inline-flex items-center gap-1.5 rounded-full border border-espresso/20 px-6 py-3 text-sm font-medium text-espresso transition hover:bg-sand"
              >
                See the café menu
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative">
              <div
                className="hero-image-settle overflow-hidden rounded-2xl border border-sand-dark bg-sand"
                style={{ animationDelay: "160ms" }}
              >
                <Image
                  src="/images/braids-wavy.jpg"
                  alt="Cornrow braids into wavy lengths at The Salon Sisters NG"
                  width={680}
                  height={760}
                  className="aspect-[4/5] max-h-[540px] w-full object-cover"
                  priority
                />
              </div>
              <div
                className="hero-rise hidden w-40 overflow-hidden rounded-xl border-4 border-cream bg-sand shadow-lg sm:block sm:absolute sm:-bottom-6 sm:-left-6"
                style={{ animationDelay: "360ms" }}
              >
                <Image
                  src="/images/ponytail-holiday.jpg"
                  alt="High sleek curled ponytail at The Salon Sisters NG"
                  width={220}
                  height={260}
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services — Clean Bordered Grid */}
      <section id="services" className="border-t border-sand-dark py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 border-b border-sand-dark pb-8 md:flex-row md:items-end">
            <div>
              <h2 className="font-serif text-3xl font-bold tracking-tight text-espresso sm:text-4xl">
                Services
              </h2>
              <p className="mt-2 max-w-md text-sm text-cocoa">
                Pick what you need and book directly on KindlyBook. Prices will
                be added once confirmed.
              </p>
            </div>
            <a
              href={BOOKING_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-espresso underline underline-offset-4 transition hover:text-gold"
            >
              Open KindlyBook
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>

          <div className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service, index) => (
              <Reveal key={service.name} delay={(index % 3) * 90}>
                <article className="group flex h-full flex-col">
                  <div className="overflow-hidden rounded-xl border border-sand-dark bg-sand">
                    <Image
                      src={service.image}
                      alt={service.alt}
                      width={500}
                      height={380}
                      className="aspect-[4/3] w-full object-cover transition duration-500 ease-out group-hover:scale-105"
                    />
                  </div>
                  <div className="mt-4 flex flex-1 flex-col">
                    <h3 className="font-serif text-xl font-bold text-espresso">
                      {service.name}
                    </h3>
                    <p className="mt-1 flex-1 text-sm leading-relaxed text-cocoa">
                      {service.note}
                    </p>
                    <a
                      href={BOOKING_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-espresso transition hover:text-gold"
                    >
                      Book this service
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </a>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* TSS Café — Sit-Out Lounge on Deep Espresso */}
      <section id="cafe" className="bg-espresso-deep py-16 text-cream sm:py-20">
        <Reveal className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <h2 className="font-serif text-3xl font-bold tracking-tight sm:text-4xl">
                TSS Café
              </h2>
              <p className="mt-2 text-sm font-medium text-gold">
                The sit-out lounge · Open every day, 9am to 7pm
              </p>
              <p className="mt-4 text-sm leading-relaxed text-cream/75 sm:text-base">
                Right now, clients have to leave Instagram and open a Google
                Drive file to check the menu. In the full site, your real café
                items and prices sit cleanly right here on the page.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href={CAFE_MENU_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-cream px-5 py-2.5 text-xs font-semibold text-espresso transition hover:bg-sand"
                >
                  Open current Drive menu
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-cream/25 px-5 py-2.5 text-xs font-semibold text-cream transition hover:bg-cream/10"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Chat on WhatsApp
                </a>
              </div>
            </div>

            <div className="space-y-6 lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border border-cream/15 bg-espresso">
                <Image
                  src="/images/tss-cafe.jpg"
                  alt="Guest enjoying a drink at TSS Café sit-out lounge"
                  width={900}
                  height={1100}
                  className="max-h-[420px] w-full object-cover object-top"
                />
              </div>

              <div className="rounded-2xl border border-cream/15 bg-espresso-soft/35 p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cream/15 pb-4">
                  <p className="font-serif text-xl font-semibold text-cream">
                    Menu Preview
                  </p>
                  <span className="text-xs text-cream/60">
                    Placeholder — real items go here
                  </span>
                </div>

                <div className="mt-6 grid gap-8 sm:grid-cols-2">
                  {cafeSections.map((sec) => (
                    <div key={sec.title}>
                      <h3 className="text-xs font-semibold tracking-wider text-gold uppercase">
                        {sec.title}
                      </h3>
                      <ul className="mt-3 space-y-3">
                        {sec.rows.map((row, i) => (
                          <li
                            key={i}
                            className="flex items-baseline justify-between gap-3 border-b border-dashed border-cream/20 pb-2 text-sm text-cream/85"
                          >
                            <span>{row}</span>
                            <span className="shrink-0 text-xs text-cream/55">
                              ₦—
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Recent Work — Clean 4-column Instagram Strip */}
      <section id="work" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-serif text-3xl font-bold tracking-tight text-espresso sm:text-4xl">
              Recent work
            </h2>
            <p className="mt-1.5 text-sm text-cocoa">
              Straight from{" "}
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-espresso underline underline-offset-4 hover:text-gold"
              >
                @thesalonsisters.ng
              </a>
            </p>
          </div>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-espresso transition hover:text-gold"
          >
            <Instagram className="h-4 w-4" />
            Follow on Instagram
          </a>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {gallery.map((item, index) => (
            <Reveal key={item.src} delay={index * 80}>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group block overflow-hidden rounded-xl border border-sand-dark bg-sand"
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  width={420}
                  height={500}
                  className="aspect-[4/5] w-full object-cover transition duration-500 ease-out group-hover:scale-105"
                />
              </a>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Visit & 24-Hour Info — Simple Side-by-Side */}
      <section id="visit" className="border-t border-sand-dark bg-sand/50 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <h2 className="font-serif text-3xl font-bold tracking-tight text-espresso sm:text-4xl">
                Visit us in Lekki Phase 1
              </h2>

              <div className="mt-6 space-y-4 text-sm text-espresso-soft">
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <div>
                    <p className="font-semibold text-espresso">Open 24 hours</p>
                    <p className="text-cocoa">
                      Salon open Monday to Sunday, day and night. TSS Café open
                      every day, 9am to 7pm.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <div>
                    <p className="font-semibold text-espresso">
                      No 1, Ayinde Goroso, Lekki
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                  <div>
                    <a
                      href={WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-espresso underline underline-offset-4 transition hover:text-gold"
                    >
                      WhatsApp: 09164341090
                    </a>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href={BOOKING_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-espresso px-6 py-3 text-sm font-semibold text-cream transition hover:bg-espresso-soft"
                >
                  <Calendar className="h-4 w-4" />
                  Book on KindlyBook
                </a>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-espresso/20 bg-cream px-5 py-3 text-sm font-medium text-espresso transition hover:bg-sand"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </a>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-espresso/20 bg-cream px-5 py-3 text-sm font-medium text-espresso transition hover:bg-sand"
                >
                  <Instagram className="h-4 w-4" />
                  Instagram
                </a>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-sand-dark bg-sand lg:col-span-7">
              <iframe
                title="Lekki Phase 1 map"
                src="https://www.openstreetmap.org/export/embed.html?bbox=3.4450%2C6.4300%2C3.4950%2C6.4620&layer=mapnik"
                className="h-80 w-full border-0 sm:h-96"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Minimal Footer */}
      <footer className="bg-espresso-deep text-cream">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-center">
            <div>
              <Image
                src="/images/salon-sisters-logo-cropped.png"
                alt="Salon Sisters — Hair Salon and Cafe Experience"
                width={919}
                height={165}
                className="h-7 w-auto object-contain brightness-0 invert sm:h-8"
              />
              <p className="mt-2 text-xs text-cream/65">
                A Deolasanni brand · Lekki Phase 1, Lagos · Open 24 hours
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs text-cream/75">
              <a href="#services" className="hover:text-cream">
                Services
              </a>
              <a href="#cafe" className="hover:text-cream">
                TSS Café
              </a>
              <a
                href={BOOKING_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-cream"
              >
                KindlyBook
              </a>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-cream"
              >
                WhatsApp
              </a>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-cream"
              >
                @thesalonsisters.ng
              </a>
            </div>
          </div>

          <div className="mt-8 flex flex-col justify-between gap-2 border-t border-cream/10 pt-5 text-[11px] text-cream/50 sm:flex-row">
            <p>© {new Date().getFullYear()} The Salon Sisters NG.</p>
            <p>Concept homepage preview — free to view, no obligation.</p>
          </div>
        </div>
      </footer>

      {/* Mobile Sticky Bottom Bar */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-sand-dark bg-cream/95 px-4 py-3 backdrop-blur-md md:hidden">
        <div className="grid grid-cols-2 gap-2.5">
          <a
            href={BOOKING_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-espresso py-3 text-xs font-semibold text-cream"
          >
            <Calendar className="h-4 w-4" />
            Book
          </a>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-espresso/25 bg-white py-3 text-xs font-semibold text-espresso"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
