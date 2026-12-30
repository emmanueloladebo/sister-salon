import type { Metadata } from "next";
import BookingFlow from "@/components/BookingFlow";
import { getSettings, listServices, listStaff } from "@/lib/db";
import { isBachsConfigured } from "@/lib/bachs";

export const metadata: Metadata = {
  title: "Book Appointment",
  description:
    "Book your hair appointment online at The Salon Sisters NG, No 1 Ayigoro, Lekki. Choose your service, stylist, and time slot.",
};

export const dynamic = "force-dynamic";

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; staff?: string }>;
}) {
  const params = await searchParams;
  const [services, staff, settings] = await Promise.all([
    listServices(true),
    listStaff(true),
    getSettings(),
  ]);

  return (
    <section className="min-h-[75vh] bg-cream">
      <BookingFlow
        services={services}
        staff={staff}
        settings={settings}
        bachsReady={isBachsConfigured()}
        initialServiceSlug={params.service}
        initialStaffSlug={params.staff}
      />
    </section>
  );
}
