import type { Metadata } from "next";
import { getSettings } from "@/lib/db";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How The Salon Sisters NG handles booking, order, and newsletter data.",
};

export const dynamic = "force-dynamic";

export default async function PrivacyPage() {
  const settings = await getSettings();
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
      <h1 className="font-serif text-4xl font-bold text-ink">Privacy Policy</h1>
      <div className="mt-6 space-y-5 text-sm leading-relaxed text-ink-soft sm:text-base">
        <p>
          <strong className="text-ink">{settings.businessName}</strong> collects
          only the details needed to manage your hair appointments, product
          orders, newsletter signups, and contact messages.
        </p>
        <div>
          <h2 className="font-serif text-xl font-bold text-ink">
            What we collect
          </h2>
          <p className="mt-1.5">
            Name, WhatsApp phone number, optional email address, booking notes,
            and delivery address when you choose delivery. Card details never
            touch this website — online payments are handled securely on Bachs
            hosted checkout.
          </p>
        </div>
        <div>
          <h2 className="font-serif text-xl font-bold text-ink">
            How we use your data
          </h2>
          <p className="mt-1.5">
            To confirm and remind you about appointments, fulfil product orders,
            reply to messages, and send email updates if you join our newsletter
            list. You can ask to be removed at any time.
          </p>
        </div>
        <div>
          <h2 className="font-serif text-xl font-bold text-ink">
            Data ownership &amp; deletion requests
          </h2>
          <p className="mt-1.5">
            To update or delete your details, message us on WhatsApp at{" "}
            <a
              href={settings.whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand underline underline-offset-4"
            >
              {settings.whatsapp}
            </a>{" "}
            or visit us at {settings.address}.
          </p>
        </div>
      </div>
    </section>
  );
}
