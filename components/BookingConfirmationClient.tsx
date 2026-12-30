"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Check,
  Copy,
  MapPin,
  MessageCircle,
  XCircle,
} from "lucide-react";
import { formatLagosTime, formatNaira } from "@/lib/format";

type BookingDetail = {
  reference: string;
  status: string;
  payment_status: string;
  start_at: string;
  end_at: string;
  total_kobo: number;
  deposit_due_kobo: number;
  amount_paid_kobo: number;
  staff?: { id: string; name: string; role: string };
  services?: Array<{
    name_snapshot: string;
    duration_snapshot: number;
    people_snapshot?: number;
  }>;
  client_name: string;
  canManage: boolean;
  withinCancelWindow: boolean;
  cancelWindowHours: number;
  cancellationPolicyText: string;
  address: string;
  whatsappLink: string;
  whatsapp: string;
};

function getTicketDate(isoUtc: string) {
  const dt = new Date(isoUtc);
  return {
    weekday: new Intl.DateTimeFormat("en-NG", {
      timeZone: "Africa/Lagos",
      weekday: "long",
    }).format(dt),
    day: new Intl.DateTimeFormat("en-NG", {
      timeZone: "Africa/Lagos",
      day: "2-digit",
    }).format(dt),
    monthYear: new Intl.DateTimeFormat("en-NG", {
      timeZone: "Africa/Lagos",
      month: "short",
      year: "numeric",
    }).format(dt),
  };
}

export default function BookingConfirmationClient({
  reference,
  token,
}: {
  reference: string;
  token?: string;
}) {
  const [booking, setBooking] = useState<BookingDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const qs = token ? `?token=${encodeURIComponent(token)}` : "";
      const res = await fetch(
        `/api/bookings/${encodeURIComponent(reference)}${qs}`
      );
      const data = (await res.json()) as BookingDetail & { error?: string };
      if (!res.ok) {
        setError(data.error || "Booking not found.");
      } else {
        setBooking(data);
        setError("");
      }
    } catch {
      setError("Could not load booking details.");
    } finally {
      setLoading(false);
    }
  }, [reference, token]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!booking || booking.status !== "pending_payment") return;
    const timer = setInterval(load, 4000);
    return () => clearInterval(timer);
  }, [booking, load]);

  function copyRef() {
    if (!booking) return;
    navigator.clipboard?.writeText(booking.reference).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function downloadIcs() {
    if (!booking) return;
    const fmt = (iso: string) =>
      iso.replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    const summary = `The Salon Sisters NG — ${(booking.services || [])
      .map((s) => s.name_snapshot)
      .join(", ")}`;
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//The Salon Sisters NG//Booking//EN",
      "BEGIN:VEVENT",
      `UID:${booking.reference}@thesalonsisters.ng`,
      `DTSTAMP:${fmt(new Date().toISOString())}`,
      `DTSTART:${fmt(booking.start_at)}`,
      `DTEND:${fmt(booking.end_at)}`,
      `SUMMARY:${summary}`,
      `LOCATION:${booking.address}`,
      `DESCRIPTION:Booking reference ${booking.reference}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${booking.reference}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleCancel() {
    if (!token || !booking) return;
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;
    setActionBusy(true);
    try {
      const res = await fetch(
        `/api/bookings/${encodeURIComponent(booking.reference)}/manage`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token, action: "cancel" }),
        }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) setError(data.error || "Could not cancel booking.");
      else await load();
    } finally {
      setActionBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <div className="h-80 animate-pulse rounded-3xl bg-cream-alt" />
      </div>
    );
  }

  if (error && !booking) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <XCircle className="mx-auto h-10 w-10 text-brand" />
        <h1 className="mt-4 font-serif text-3xl font-bold text-ink">
          Ticket not found
        </h1>
        <p className="mt-2 text-sm text-ink-soft">{error}</p>
        <Link
          href="/book"
          className="mt-7 inline-flex min-h-[46px] items-center justify-center rounded-full bg-brand px-7 py-3 text-sm font-semibold text-white"
        >
          Book an appointment
        </Link>
      </div>
    );
  }

  if (!booking) return null;

  const isPending = booking.status === "pending_payment";
  const isCancelled =
    booking.status === "cancelled" || booking.status === "expired";
  const ticketDate = getTicketDate(booking.start_at);
  const firstName = booking.client_name.split(" ")[0] || "Guest";
  const totalMins = (booking.services || []).reduce(
    (sum, s) => sum + s.duration_snapshot,
    0
  );
  const balanceKobo = Math.max(0, booking.total_kobo - booking.amount_paid_kobo);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${booking.address}, Lagos`
  )}`;

  return (
    <div className="bg-cream py-8 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-ink-soft uppercase transition hover:text-brand"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          The Salon Sisters
        </Link>

        {/* Two-part Perforated Salon Ticket */}
        <article className="relative flex flex-col overflow-hidden rounded-3xl border border-border bg-white md:flex-row">
          {/* LEFT STUB (Deep Burgundy Date & Time) */}
          <div className="relative flex flex-col justify-between bg-brand-deep p-7 text-cream md:w-[34%] md:p-8">
            <div className="flex items-center justify-between gap-2 md:flex-col md:items-start">
              <span className="text-[11px] font-semibold tracking-[0.2em] text-cream/65 uppercase">
                Appointment Pass
              </span>
              <span
                className={`rounded-full px-3 py-1 text-[10px] font-bold tracking-wider uppercase ${
                  isCancelled
                    ? "bg-white/15 text-cream/80"
                    : "bg-cream text-brand-deep"
                }`}
              >
                {isCancelled
                  ? "Cancelled"
                  : isPending
                  ? "Pending"
                  : "Confirmed"}
              </span>
            </div>

            <div className="my-7 md:my-10">
              <p className="font-serif text-7xl font-bold leading-none tracking-tight text-white sm:text-8xl">
                {ticketDate.day}
              </p>
              <p className="mt-2 font-serif text-xl font-medium text-cream">
                {ticketDate.monthYear}
              </p>
              <p className="mt-0.5 text-xs text-cream/70">
                {ticketDate.weekday}
              </p>

              <div className="mt-6 border-t border-white/15 pt-4">
                <p className="text-[10px] font-semibold tracking-[0.18em] text-cream/60 uppercase">
                  Arrival Time
                </p>
                <p className="mt-1 font-serif text-2xl font-bold text-white">
                  {formatLagosTime(booking.start_at)}
                </p>
                <p className="mt-0.5 text-[11px] text-cream/65">
                  Lagos time (WAT)
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={copyRef}
              className="inline-flex w-fit items-center gap-2 border-b border-dashed border-white/35 pb-1 text-xs font-semibold tracking-[0.14em] text-cream uppercase transition hover:text-white"
            >
              <span>{booking.reference}</span>
              {copied ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>

            {/* Decorative ticket notches (desktop vertical tear) */}
            <span
              aria-hidden="true"
              className="pointer-events-none hidden h-7 w-7 rounded-full bg-cream md:block md:absolute md:-right-3.5 md:-top-3.5"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none hidden h-7 w-7 rounded-full bg-cream md:block md:absolute md:-bottom-3.5 md:-right-3.5"
            />
          </div>

          {/* Perforated horizontal seam on mobile / vertical dashed line on desktop */}
          <div
            aria-hidden="true"
            className="border-t-2 border-dashed border-border md:border-l-2 md:border-t-0"
          />

          {/* RIGHT MAIN TICKET BODY */}
          <div className="flex flex-1 flex-col justify-between p-6 sm:p-8 md:p-10">
            <div>
              <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
                {isCancelled
                  ? `Cancelled, ${firstName}.`
                  : isPending
                  ? `Hold tight, ${firstName}.`
                  : `See you soon, ${firstName}.`}
              </h1>
              <p className="mt-2 text-sm text-ink-soft">
                {isPending
                  ? "We are confirming your payment with Bachs. This ticket updates automatically."
                  : isCancelled
                  ? "This slot has been released back to the calendar."
                  : "Your chair is reserved. Keep this ticket handy when you arrive."}
              </p>

              {/* Editorial hairline receipt */}
              <div className="mt-7 divide-y divide-border border-y border-border text-sm">
                <div className="flex items-baseline justify-between gap-4 py-3.5">
                  <span className="text-xs font-semibold tracking-wider text-ink-soft uppercase">
                    Stylist
                  </span>
                  <span className="font-serif text-base font-bold text-ink">
                    {booking.staff?.name || "Assigned stylist"}
                  </span>
                </div>

                <div className="py-3.5">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-xs font-semibold tracking-wider text-ink-soft uppercase">
                      Services
                    </span>
                    <span className="text-xs text-ink-soft">
                      {totalMins} mins total
                    </span>
                  </div>
                  <ul className="mt-2 space-y-1.5">
                    {(booking.services || []).map((s, idx) => (
                      <li
                        key={`${s.name_snapshot}-${idx}`}
                        className="flex items-baseline justify-between gap-3 text-sm text-ink"
                      >
                        <span className="font-medium">
                          {s.name_snapshot}
                          {s.people_snapshot && s.people_snapshot > 1
                            ? ` × ${s.people_snapshot}`
                            : ""}
                        </span>
                        <span className="shrink-0 text-xs text-ink-soft">
                          {s.duration_snapshot}m
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-col justify-between gap-1 py-3.5 sm:flex-row sm:items-center">
                  <span className="text-xs font-semibold tracking-wider text-ink-soft uppercase">
                    Where
                  </span>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-ink underline decoration-border underline-offset-4 transition hover:text-brand"
                  >
                    <MapPin className="h-3.5 w-3.5 text-brand" />
                    {booking.address}
                    <ArrowUpRight className="h-3.5 w-3.5 text-brand" />
                  </a>
                </div>

                <div className="flex flex-col justify-between gap-1 py-3.5 sm:flex-row sm:items-baseline">
                  <span className="text-xs font-semibold tracking-wider text-ink-soft uppercase">
                    Payment
                  </span>
                  <div className="sm:text-right">
                    <p className="font-semibold capitalize text-ink">
                      {booking.payment_status.replace(/_/g, " ")}
                    </p>
                    {booking.total_kobo > 0 && (
                      <p className="text-xs text-ink-soft">
                        {formatNaira(booking.amount_paid_kobo)} paid ·{" "}
                        {formatNaira(balanceKobo)} due at salon
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {error && (
                <p className="mt-4 text-xs font-medium text-brand">{error}</p>
              )}
            </div>

            {/* Actions */}
            <div className="mt-8 space-y-5">
              <div className="flex flex-col gap-3 sm:flex-row">
                {!isCancelled && (
                  <button
                    type="button"
                    onClick={downloadIcs}
                    className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-hover"
                  >
                    <Calendar className="h-4 w-4" />
                    Save to calendar
                  </button>
                )}
                <a
                  href={`${booking.whatsappLink}?text=${encodeURIComponent(
                    `Hello, my booking reference is ${booking.reference}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full border border-border bg-cream px-5 py-3 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
                >
                  <MessageCircle className="h-4 w-4 text-brand" />
                  WhatsApp salon
                </a>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-soft">
                <Link
                  href="/booking-policy"
                  className="underline underline-offset-4 transition hover:text-brand"
                >
                  Booking Policy
                </Link>
                {booking.canManage && !isCancelled && (
                  booking.withinCancelWindow ? (
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={handleCancel}
                      className="font-semibold text-brand underline underline-offset-4 transition hover:text-ink disabled:opacity-50"
                    >
                      {actionBusy ? "Cancelling..." : "Cancel booking"}
                    </button>
                  ) : (
                    <span>
                      Within {booking.cancelWindowHours} hrs — message us to
                      adjust
                    </span>
                  )
                )}
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
