import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Calendar } from "lucide-react";

export const metadata: Metadata = {
  title: "Booking Policy",
  description:
    "Review The Salon Sisters NG booking policy before confirming your appointment in Lekki.",
};

export default function BookingPolicyPage() {
  return (
    <section className="bg-cream py-14 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <Link
          href="/book"
          className="mb-8 inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft transition hover:text-brand"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to booking
        </Link>

        <div className="rounded-3xl border border-border bg-white p-6 sm:p-10 md:p-12">
          <p className="text-xs font-semibold tracking-[0.16em] text-brand uppercase">
            Booking Policy
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Read our booking policy
          </h1>
          <p className="mt-2 text-base font-medium text-ink-soft">
            A few things you need to know before you book our services
          </p>

          <p className="mt-6 text-sm leading-relaxed text-ink-soft sm:text-base">
            Welcome to <strong className="text-ink">THE SALON SISTERS</strong>.
            We are committed to providing every guest with exceptional service,
            genuine hospitality, and a seamless salon experience. Kindly review
            our booking policy before confirming your appointment.
          </p>

          <div className="mt-8 space-y-7 text-sm leading-relaxed text-ink-soft sm:text-base">
            <div>
              <h2 className="font-serif text-xl font-bold text-ink">
                Booking Confirmation
              </h2>
              <p className="mt-2">
                Appointments are confirmed only after your booking retainer has
                been received. Your booking retainer secures your appointment
                and will be deducted from your final service total.
              </p>
            </div>

            <div>
              <h2 className="font-serif text-xl font-bold text-ink">
                Consultations
              </h2>
              <p className="mt-2">
                A consultation is required before booking colour services,
                colour corrections, layering, and major hair transformations to
                ensure we recommend the best service for your hair.
              </p>
            </div>

            <div>
              <h2 className="font-serif text-xl font-bold text-ink">
                Hair Preparation
              </h2>
              <p className="mt-2">
                All client-provided hair requiring customization must be
                delivered to the salon at least 72 hours before your
                appointment. This includes new lace wigs, wigs requiring
                washing, colouring, toning, or any other preparation.
              </p>
              <p className="mt-3">
                Wigs will be inspected before your appointment. If a wig has
                been poorly constructed or is unsuitable for installation, we
                may recommend a rewigging service before proceeding. Rewigging
                is charged separately.
              </p>
            </div>

            <div>
              <h2 className="font-serif text-xl font-bold text-ink">
                Rescheduling &amp; Cancellations
              </h2>
              <p className="mt-2">
                Appointments may be rescheduled with at least 48 hours&rsquo;
                notice.
              </p>
              <p className="mt-3">
                Booking retainers are non-refundable. Appointments cancelled
                with sufficient notice will receive a store credit that can be
                used towards a future appointment.
              </p>
              <p className="mt-3">
                Cancellations made less than 48 hours before the appointment and
                no-shows will forfeit the booking retainer.
              </p>
            </div>

            <div>
              <h2 className="font-serif text-xl font-bold text-ink">
                Late Arrivals
              </h2>
              <p className="mt-2">
                Clients arriving more than 15 minutes late may have their
                appointment shortened or rescheduled to avoid affecting other
                scheduled appointments.
              </p>
            </div>

            <div>
              <h2 className="font-serif text-xl font-bold text-ink">
                Service Changes
              </h2>
              <p className="mt-2">
                If you wish to add or change a service on the day of your
                appointment, we will do our best to accommodate your request.
                Additional services are subject to stylist availability and may
                require additional waiting time or rescheduling.
              </p>
            </div>

            <div>
              <h2 className="font-serif text-xl font-bold text-ink">
                Salon Changes
              </h2>
              <p className="mt-2">
                If we are unable to honour your appointment due to unforeseen
                circumstances or stylist unavailability, you may choose to:
              </p>
              <ul className="mt-2 list-disc space-y-1.5 pl-5">
                <li>Reschedule your appointment;</li>
                <li>
                  Be attended to by another qualified stylist (subject to your
                  approval); or
                </li>
                <li>
                  Receive a full refund of your booking retainer if we are
                  unable to accommodate you.
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-serif text-xl font-bold text-ink">
                Health &amp; Allergies
              </h2>
              <p className="mt-2">
                Please inform us before your appointment if you have any
                allergies, scalp sensitivities, medical conditions, or anything
                that may affect your service.
              </p>
            </div>

            <div>
              <h2 className="font-serif text-xl font-bold text-ink">
                Guests &amp; Children
              </h2>
              <p className="mt-2">
                We love creating a welcoming community at THE SALON SISTERS. If
                you&rsquo;d like to come with a guest, kindly notify us in
                advance so we can accommodate you comfortably. Unannounced
                guests may not be accommodated.
              </p>
              <p className="mt-3">
                For the comfort and safety of everyone, children should only
                attend if they are booked for a service.
              </p>
            </div>

            <div>
              <h2 className="font-serif text-xl font-bold text-ink">
                Photography &amp; Content
              </h2>
              <p className="mt-2">
                By booking an appointment, you acknowledge that photos and videos
                may be taken within the salon for marketing and educational
                purposes. If you prefer not to have your face shown, please let
                our team know before your service begins, and we&rsquo;ll
                happily respect your privacy while showcasing our work.
              </p>
            </div>

            <div>
              <h2 className="font-serif text-xl font-bold text-ink">
                Service Satisfaction &amp; Refunds
              </h2>
              <p className="mt-2">
                Your satisfaction is important to us. Please review your
                hairstyle with your stylist before leaving the salon. If any
                adjustments are needed, we&rsquo;ll be happy to make them during
                your appointment.
              </p>
              <p className="mt-3">
                Once a service has been approved and completed, we do not offer
                refunds based on personal preference or concerns raised after
                leaving the salon.
              </p>
            </div>

            <div className="border-t border-border pt-7">
              <h2 className="font-serif text-xl font-bold text-ink">
                A Final Note 🤍
              </h2>
              <p className="mt-2">
                Thank you for choosing THE SALON SISTERS.
              </p>
              <p className="mt-2">
                We&rsquo;re more than a salon—we&rsquo;re a space where
                beautiful hair meets genuine hospitality, meaningful
                connections, and intentional care. These policies help us
                provide every guest with the exceptional experience they
                deserve.
              </p>
              <p className="mt-2 font-medium text-ink">
                We can&rsquo;t wait to welcome you.
              </p>
            </div>
          </div>

          <div className="mt-10 border-t border-border pt-7">
            <Link
              href="/book"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-brand px-7 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover"
            >
              <Calendar className="h-4 w-4" />
              Continue to booking
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
