import type { Metadata } from "next";
import { getSettings } from "@/lib/db";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Booking, cancellation, payment, and order terms for The Salon Sisters NG.",
};

export const dynamic = "force-dynamic";

export default async function TermsPage() {
  const settings = await getSettings();
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
      <h1 className="font-serif text-4xl font-bold text-ink">
        Terms &amp; Conditions
      </h1>
      <div className="mt-6 space-y-5 text-sm leading-relaxed text-ink-soft sm:text-base">
        <div>
          <h2 className="font-serif text-xl font-bold text-ink">
            Bookings &amp; deposits
          </h2>
          <p className="mt-1.5">
            Appointments are confirmed based on available stylist calendars.
            Where a deposit is required, the slot is held for 15 minutes during
            payment and confirmed once payment clears. Services without a listed
            online price are confirmed and paid at the salon.
          </p>
        </div>
        <div>
          <h2 className="font-serif text-xl font-bold text-ink">
            Rescheduling &amp; cancellations
          </h2>
          <p className="mt-1.5">{settings.cancellationPolicyText}</p>
        </div>
        <div>
          <h2 className="font-serif text-xl font-bold text-ink">
            Online payments &amp; orders
          </h2>
          <p className="mt-1.5">
            All online payments are processed by Bachs. Orders are confirmed and
            stock is reserved once payment is verified. Refunds are handled
            directly by the salon team.
          </p>
        </div>
        <div>
          <h2 className="font-serif text-xl font-bold text-ink">Contact</h2>
          <p className="mt-1.5">
            {settings.businessName}, {settings.address}. WhatsApp:{" "}
            <a
              href={settings.whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand underline underline-offset-4"
            >
              {settings.whatsapp}
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
