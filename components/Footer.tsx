import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Instagram, MapPin, MessageCircle } from "lucide-react";
import { NAV_LINKS, SITE } from "@/lib/site";
import { getSettings } from "@/lib/db";
import { formatSalonHoursSummary } from "@/lib/format";

export default async function Footer() {
  const settings = await getSettings();
  const salonHoursText = formatSalonHoursSummary(
    settings.open24Hours,
    settings.walkInHours
  );

  return (
    <footer className="bg-brand-deep text-cream">
      <div className="mx-auto max-w-6xl px-4 pb-12 pt-14 sm:px-6">
        <div className="grid gap-10 pb-12 sm:grid-cols-2 lg:grid-cols-12">
          <div className="sm:col-span-2 lg:col-span-4">
            <Link href="/" className="inline-flex">
              <Image
                src="/images/salon-sisters-logo-cropped.png"
                alt="Salon Sisters — Hair Salon and Cafe Experience"
                width={919}
                height={165}
                className="h-8 w-auto object-contain brightness-0 invert sm:h-9"
              />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/75">
              {settings.brandLine}
            </p>
          </div>

          <div className="lg:col-span-2">
            <p className="text-xs font-semibold tracking-wider text-cream/60 uppercase">
              Pages
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-cream/85">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/book" className="transition hover:text-white">
                  Book Appointment
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <p className="text-xs font-semibold tracking-wider text-cream/60 uppercase">
              Hours
            </p>
            <ul className="mt-4 space-y-3.5 text-sm text-cream/85">
              <li>
                <p className="font-semibold text-white">Hair Salon</p>
                <p className="mt-0.5 text-xs text-cream/75">{salonHoursText}</p>
              </li>
              <li>
                <p className="font-semibold text-white">TSS Café</p>
                <p className="mt-0.5 text-xs text-cream/75">{settings.cafeHours}</p>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <p className="text-xs font-semibold tracking-wider text-cream/60 uppercase">
              Visit &amp; Connect
            </p>
            <ul className="mt-4 space-y-3 text-sm text-cream/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-cream/70" />
                <span>{settings.address}</span>
              </li>
              <li>
                <a
                  href={settings.whatsappLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 transition hover:text-white"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-cream/70" />
                  {settings.whatsapp}
                </a>
              </li>
              <li>
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 transition hover:text-white"
                >
                  <Instagram className="h-4 w-4 shrink-0 text-cream/70" />
                  {settings.instagramHandle}
                </a>
              </li>
              <li>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.mapQuery)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-white underline underline-offset-4 transition hover:text-cream"
                >
                  Get directions
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 border-t border-white/15 pt-6 text-xs text-cream/65 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <p>© {new Date().getFullYear()} {SITE.name}. All rights reserved.</p>
            <Link href="/booking-policy" className="hover:text-white">
              Booking Policy
            </Link>
            <Link href="/privacy" className="hover:text-white">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms
            </Link>
          </div>
          <p>
            Developed by{" "}
            <a
              href="https://emmanueloladebo.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-white underline underline-offset-4 transition hover:text-cream"
            >
              Emmanuel Oladebo
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
