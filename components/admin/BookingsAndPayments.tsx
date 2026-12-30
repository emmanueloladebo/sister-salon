"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  Calendar,
  Clock,
  Copy,
  Download,
  Mail,
  MessageCircle,
  Plus,
  X,
} from "lucide-react";
import {
  formatDuration,
  formatLagosDate,
  formatLagosTime,
  formatNaira,
  toLagosDateString,
} from "@/lib/format";
import type { BookingRecord, BookingStatus, PaymentRecord } from "@/lib/types";
import {
  getPaymentRefundTotal,
  getPaymentTotals,
  parseManualRefunds,
} from "@/lib/refunds";
import { statusBadgeClass, type TabProps } from "./types";
import {
  AdminDrawer,
  AdminEmptyState,
  AdminPageHeader,
  AdminSearchInput,
  AdminStatCard,
  AdminStatusBadge,
  primaryBtnClass,
  secondaryBtnClass,
} from "./ui";

export function BookingsTab({ data, refresh, showToast }: TabProps) {
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState<"all" | "today" | "tomorrow" | "upcoming">("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [staffFilter, setStaffFilter] = useState<string>("all");
  const [selected, setSelected] = useState<BookingRecord | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  // Admin notes editing state inside drawer
  const [notesDraft, setNotesDraft] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [savingDrawer, setSavingDrawer] = useState(false);

  // Manual walk-in form
  const [wName, setWName] = useState("");
  const [wWhatsapp, setWWhatsapp] = useState("");
  const [wEmail, setWEmail] = useState("");
  const [wStaffId, setWStaffId] = useState(data.staff[0]?.id || "");
  const [wServiceIds, setWServiceIds] = useState<string[]>(
    data.services[0]?.id ? [data.services[0].id] : []
  );
  const [wDate, setWDate] = useState(toLagosDateString());
  const [wTime, setWTime] = useState("10:00");
  const [wNotes, setWNotes] = useState("");
  const [addingWalkIn, setAddingWalkIn] = useState(false);

  const todayStr = toLagosDateString(new Date());
  const tomorrowStr = toLagosDateString(
    new Date(Date.now() + 24 * 60 * 60 * 1000)
  );

  const dateCounts = useMemo(() => {
    let today = 0;
    let tomorrow = 0;
    let upcoming = 0;
    for (const b of data.bookings) {
      const d = toLagosDateString(new Date(b.start_at));
      if (d === todayStr) today++;
      if (d === tomorrowStr) tomorrow++;
      if (d >= todayStr) upcoming++;
    }
    return { all: data.bookings.length, today, tomorrow, upcoming };
  }, [data.bookings, todayStr, tomorrowStr]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.bookings
      .slice()
      .sort((a, b) =>
        dateFilter === "upcoming" || dateFilter === "today" || dateFilter === "tomorrow"
          ? a.start_at.localeCompare(b.start_at)
          : b.start_at.localeCompare(a.start_at)
      )
      .filter((b) => {
        const d = toLagosDateString(new Date(b.start_at));
        if (dateFilter === "today" && d !== todayStr) return false;
        if (dateFilter === "tomorrow" && d !== tomorrowStr) return false;
        if (dateFilter === "upcoming" && d < todayStr) return false;
        if (statusFilter !== "all" && b.status !== statusFilter) return false;
        if (staffFilter !== "all" && b.staff_id !== staffFilter) return false;
        if (!q) return true;
        return (
          b.reference.toLowerCase().includes(q) ||
          (b.customer?.name || "").toLowerCase().includes(q) ||
          (b.customer?.whatsapp || "").toLowerCase().includes(q) ||
          (b.customer?.email || "").toLowerCase().includes(q) ||
          (b.staff?.name || "").toLowerCase().includes(q) ||
          (b.services || []).some((s) => s.name_snapshot.toLowerCase().includes(q))
        );
      });
  }, [data.bookings, search, dateFilter, todayStr, tomorrowStr, statusFilter, staffFilter]);

  function openBooking(b: BookingRecord) {
    setSelected(b);
    setNotesDraft(b.admin_notes || "");
    setCancelReason(b.cancelled_reason || "");
  }

  async function updateBookingRecord(
    id: string,
    patch: { status?: BookingStatus; admin_notes?: string; cancelled_reason?: string }
  ) {
    setSavingDrawer(true);
    try {
      const res = await fetch("/api/admin/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      if (res.ok) {
        const body = (await res.json()) as { booking: BookingRecord };
        setSelected(body.booking);
        showToast("Booking updated");
        await refresh();
      } else {
        showToast("Could not update booking");
      }
    } finally {
      setSavingDrawer(false);
    }
  }

  async function handleAddWalkIn(e: FormEvent) {
    e.preventDefault();
    if (!wStaffId) {
      showToast("Add a staff member first");
      return;
    }
    setAddingWalkIn(true);
    try {
      const res = await fetch("/api/admin/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: wName,
          whatsapp: wWhatsapp,
          email: wEmail || undefined,
          staff_id: wStaffId,
          service_ids: wServiceIds,
          date: wDate,
          time: wTime,
          source: "walk_in",
          notes: wNotes,
        }),
      });
      if (res.ok) {
        setWName("");
        setWWhatsapp("");
        setWEmail("");
        setWNotes("");
        setShowAdd(false);
        showToast("Walk-in booking created");
        await refresh();
      } else {
        showToast("Could not create booking");
      }
    } finally {
      setAddingWalkIn(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Header & Actions */}
      <AdminPageHeader
        title="Bookings"
        count={filtered.length}
        subtitle="Click any booking row to view full details, notes, payment, and actions."
        actions={
          <>
            <a
              href="/api/admin/bookings?format=csv"
              className={secondaryBtnClass}
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </a>
            <button
              type="button"
              onClick={() => setShowAdd((v) => !v)}
              className={primaryBtnClass}
            >
              <Plus className="h-3.5 w-3.5" />
              Add walk-in
            </button>
          </>
        }
      />

      {/* Walk-in Booking Form */}
      {showAdd && (
        <form
          onSubmit={handleAddWalkIn}
          className="space-y-4 rounded-2xl border border-border bg-cream-alt p-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg font-bold text-ink">
              New walk-in / manual booking
            </h3>
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="text-ink-soft hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <input
              required
              value={wName}
              onChange={(e) => setWName(e.target.value)}
              placeholder="Client name *"
              className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm"
            />
            <input
              required
              value={wWhatsapp}
              onChange={(e) => setWWhatsapp(e.target.value)}
              placeholder="WhatsApp number *"
              className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm"
            />
            <input
              type="email"
              value={wEmail}
              onChange={(e) => setWEmail(e.target.value)}
              placeholder="Email (optional)"
              className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm"
            />
            <select
              required
              value={wStaffId}
              onChange={(e) => setWStaffId(e.target.value)}
              className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm"
            >
              <option value="">Select stylist...</option>
              {data.staff.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name}
                </option>
              ))}
            </select>
            <input
              type="date"
              required
              value={wDate}
              onChange={(e) => setWDate(e.target.value)}
              className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm"
            />
            <input
              type="time"
              required
              value={wTime}
              onChange={(e) => setWTime(e.target.value)}
              className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold text-ink">Services</p>
            <div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto">
              {data.services.map((sv) => {
                const on = wServiceIds.includes(sv.id);
                return (
                  <button
                    key={sv.id}
                    type="button"
                    onClick={() =>
                      setWServiceIds((prev) =>
                        prev.includes(sv.id)
                          ? prev.filter((x) => x !== sv.id)
                          : [...prev, sv.id]
                      )
                    }
                    className={`rounded-full border px-3 py-1 text-xs font-medium ${
                      on
                        ? "border-brand bg-brand text-white"
                        : "border-border bg-white text-ink-soft"
                    }`}
                  >
                    {sv.name}
                  </button>
                );
              })}
            </div>
          </div>

          <input
            value={wNotes}
            onChange={(e) => setWNotes(e.target.value)}
            placeholder="Notes (optional)"
            className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm"
          />

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={addingWalkIn}
              className="rounded-full bg-brand px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-hover disabled:opacity-60"
            >
              {addingWalkIn ? "Saving..." : "Create booking"}
            </button>
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="rounded-full border border-border bg-white px-5 py-2.5 text-xs font-semibold"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Quick Date Pills */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "all", label: `All (${dateCounts.all})` },
            { id: "today", label: `Today (${dateCounts.today})` },
            { id: "tomorrow", label: `Tomorrow (${dateCounts.tomorrow})` },
            { id: "upcoming", label: `Upcoming (${dateCounts.upcoming})` },
          ] as const
        ).map((pill) => {
          const active = dateFilter === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => setDateFilter(pill.id)}
              className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${
                active
                  ? "border-brand bg-brand text-white"
                  : "border-border bg-white text-ink hover:border-brand"
              }`}
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      {/* Search & Filters */}
      <div className="grid gap-3 sm:grid-cols-12">
        <AdminSearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search name, phone, or TSS- ref..."
          className="sm:col-span-6"
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-border bg-white px-3 py-2.5 text-sm sm:col-span-3"
        >
          <option value="all">All statuses</option>
          <option value="confirmed">Confirmed</option>
          <option value="pending_payment">Pending payment</option>
          <option value="pending_approval">Pending approval</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
          <option value="no_show">No-show</option>
          <option value="expired">Expired</option>
        </select>
        <select
          value={staffFilter}
          onChange={(e) => setStaffFilter(e.target.value)}
          className="rounded-xl border border-border bg-white px-3 py-2.5 text-sm sm:col-span-3"
        >
          <option value="all">All stylists</option>
          {data.staff.map((st) => (
            <option key={st.id} value={st.id}>
              {st.name}
            </option>
          ))}
        </select>
      </div>

      {/* Bookings: Mobile Card Stack + Desktop Table */}
      <div className="overflow-hidden rounded-2xl border border-border bg-white">
        {filtered.length === 0 ? (
          <div className="p-5">
            <AdminEmptyState message="No bookings match your filters." />
          </div>
        ) : (
          <>
            {/* Mobile cards (no horizontal scroll) */}
            <div className="divide-y divide-border md:hidden">
              {filtered.map((b) => {
                const canConfirm =
                  b.status === "pending_payment" ||
                  b.status === "pending_approval";
                const canComplete = b.status === "confirmed";
                return (
                  <div key={b.id} className="space-y-3 p-4">
                    <div
                      onClick={() => openBooking(b)}
                      className="cursor-pointer space-y-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-[15px] font-bold text-ink">
                            {b.customer?.name || "Client"}
                          </p>
                          <p className="text-xs font-semibold text-brand">
                            {b.reference}
                          </p>
                        </div>
                        <AdminStatusBadge status={b.status} />
                      </div>
                      <p className="text-xs font-medium text-ink">
                        {formatLagosDate(b.start_at)} ·{" "}
                        {formatLagosTime(b.start_at)}
                      </p>
                      <p className="truncate text-xs text-ink-soft">
                        {b.staff?.name || "Unassigned"} ·{" "}
                        {(b.services || [])
                          .map((s) => s.name_snapshot)
                          .join(", ") || "Service"}
                      </p>
                      <p className="text-xs text-ink-soft">
                        Total:{" "}
                        <span className="font-semibold text-ink">
                          {formatNaira(b.total_kobo)}
                        </span>{" "}
                        · Paid:{" "}
                        <span className="font-semibold text-ink">
                          {formatNaira(b.amount_paid_kobo)}
                        </span>
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {canConfirm && (
                        <button
                          type="button"
                          disabled={savingDrawer}
                          onClick={() =>
                            updateBookingRecord(b.id, { status: "confirmed" })
                          }
                          className="flex-1 rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
                        >
                          Confirm
                        </button>
                      )}
                      {canComplete && (
                        <button
                          type="button"
                          disabled={savingDrawer}
                          onClick={() =>
                            updateBookingRecord(b.id, { status: "completed" })
                          }
                          className="flex-1 rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
                        >
                          Mark done
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openBooking(b)}
                        className="flex-1 rounded-full border border-border bg-cream px-4 py-2 text-xs font-semibold text-ink"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-border bg-cream-alt text-[11px] font-semibold tracking-wider text-ink-soft uppercase">
                <tr>
                  <th className="px-4 py-3">Ref / Client</th>
                  <th className="px-4 py-3">Date &amp; Time</th>
                  <th className="px-4 py-3">Stylist</th>
                  <th className="px-4 py-3">Total / Paid</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((b) => (
                  <tr
                    key={b.id}
                    onClick={() => openBooking(b)}
                    className="cursor-pointer transition hover:bg-cream/60"
                  >
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-ink">
                        {b.customer?.name || "Client"}
                      </p>
                      <p className="text-xs text-brand">{b.reference}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-ink-soft">
                      <p className="font-medium text-ink">
                        {formatLagosDate(b.start_at)}
                      </p>
                      <p>{formatLagosTime(b.start_at)}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-ink">
                      {b.staff?.name || "Unassigned"}
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-semibold text-ink">
                        {formatNaira(b.total_kobo)}
                      </p>
                      <p className="text-ink-soft">
                        Paid: {formatNaira(b.amount_paid_kobo)}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <AdminStatusBadge status={b.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </>
        )}
      </div>

      {/* Full Booking Detail Drawer */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-ink/40 backdrop-blur-[1px]"
          onClick={() => setSelected(null)}
        >
          <div
            className="flex h-full w-full max-w-lg flex-col overflow-y-auto bg-white p-6 shadow-2xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <p className="text-xs font-semibold tracking-wider text-brand uppercase">
                  {selected.reference} · {selected.source.replace(/_/g, " ")}
                </p>
                <h3 className="mt-1 font-serif text-2xl font-bold text-ink">
                  {selected.customer?.name || "Booking Details"}
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${statusBadgeClass(
                      selected.status
                    )}`}
                  >
                    {selected.status.replace(/_/g, " ")}
                  </span>
                  <span className="rounded-full border border-border bg-cream px-2.5 py-0.5 text-[11px] font-medium capitalize text-ink-soft">
                    Payment: {selected.payment_status.replace(/_/g, " ")}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close drawer"
                className="rounded-full border border-border p-2 text-ink-soft hover:border-brand hover:text-brand"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-6 py-5 text-sm">
              {/* Client Contact */}
              <div className="rounded-2xl border border-border bg-cream-alt/60 p-4">
                <p className="text-[11px] font-semibold tracking-wider text-ink-soft uppercase">
                  Client
                </p>
                <p className="mt-1 font-semibold text-ink">
                  {selected.customer?.name}
                </p>
                <div className="mt-2 flex flex-wrap gap-3 text-xs">
                  {selected.customer?.whatsapp && (
                    <a
                      href={`https://wa.me/${selected.customer.whatsapp.replace(
                        /\D/g,
                        ""
                      )}?text=${encodeURIComponent(
                        `Hello ${selected.customer.name}, regarding your booking ${selected.reference}`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-brand underline underline-offset-4"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      {selected.customer.whatsapp}
                    </a>
                  )}
                  {selected.customer?.email && (
                    <a
                      href={`mailto:${selected.customer.email}`}
                      className="inline-flex items-center gap-1 text-ink-soft hover:text-brand"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      {selected.customer.email}
                    </a>
                  )}
                </div>
              </div>

              {/* Schedule Info */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-border p-3.5">
                  <p className="inline-flex items-center gap-1 text-ink-soft">
                    <Calendar className="h-3.5 w-3.5 text-brand" />
                    Date
                  </p>
                  <p className="mt-1 text-sm font-semibold text-ink">
                    {formatLagosDate(selected.start_at)}
                  </p>
                </div>
                <div className="rounded-xl border border-border p-3.5">
                  <p className="inline-flex items-center gap-1 text-ink-soft">
                    <Clock className="h-3.5 w-3.5 text-brand" />
                    Time (WAT)
                  </p>
                  <p className="mt-1 text-sm font-semibold text-ink">
                    {formatLagosTime(selected.start_at)} –{" "}
                    {formatLagosTime(selected.end_at)}
                  </p>
                </div>
              </div>

              <div className="text-xs">
                <p className="font-semibold tracking-wider text-ink-soft uppercase">
                  Stylist
                </p>
                <p className="mt-1 text-sm font-semibold text-ink">
                  {selected.staff?.name || "Unassigned"}{" "}
                  {selected.staff?.role ? (
                    <span className="text-xs font-normal text-ink-soft">
                      · {selected.staff.role}
                    </span>
                  ) : null}
                </p>
              </div>

              {/* Services Breakdown */}
              <div>
                <p className="text-xs font-semibold tracking-wider text-ink-soft uppercase">
                  Services
                </p>
                <ul className="mt-2 divide-y divide-border rounded-2xl border border-border">
                  {(selected.services || []).map((s) => (
                    <li
                      key={s.id}
                      className="flex items-center justify-between gap-3 px-4 py-2.5 text-xs sm:text-sm"
                    >
                      <div>
                        <p className="font-medium text-ink">
                          {s.name_snapshot}
                          {s.people_snapshot && s.people_snapshot > 1
                            ? ` × ${s.people_snapshot}`
                            : ""}
                        </p>
                        <p className="text-[11px] text-ink-soft">
                          {formatDuration(s.duration_snapshot)}
                        </p>
                      </div>
                      <span className="font-semibold text-ink">
                        {formatNaira(s.price_snapshot_kobo)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Payment Breakdown */}
              <div className="space-y-1.5 rounded-2xl border border-border bg-cream/60 p-4 text-xs">
                <p className="mb-2 font-semibold tracking-wider text-ink-soft uppercase">
                  Payment Breakdown
                </p>
                <div className="flex justify-between">
                  <span className="text-ink-soft">Total</span>
                  <span className="font-semibold text-ink">
                    {formatNaira(selected.total_kobo)}
                  </span>
                </div>
                {Boolean(selected.discount_kobo) && (
                  <div className="flex justify-between text-brand">
                    <span>Discount ({selected.discount_code})</span>
                    <span>−{formatNaira(selected.discount_kobo || 0)}</span>
                  </div>
                )}
                {Boolean(selected.processing_fee_kobo) && (
                  <div className="flex justify-between text-ink-soft">
                    <span>Processing fee</span>
                    <span>{formatNaira(selected.processing_fee_kobo || 0)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-ink-soft">Paid online</span>
                  <span className="font-semibold text-ink">
                    {formatNaira(selected.amount_paid_kobo)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-border pt-2 font-bold text-ink">
                  <span>Balance due at salon</span>
                  <span className="text-brand">
                    {formatNaira(
                      Math.max(0, selected.total_kobo - selected.amount_paid_kobo)
                    )}
                  </span>
                </div>
              </div>

              {selected.client_notes && (
                <div>
                  <p className="text-xs font-semibold tracking-wider text-ink-soft uppercase">
                    Client Notes
                  </p>
                  <p className="mt-1 rounded-xl border border-border bg-cream px-3.5 py-2.5 text-xs text-ink">
                    {selected.client_notes}
                  </p>
                </div>
              )}

              {/* Admin Notes */}
              <div>
                <label className="text-xs font-semibold tracking-wider text-ink-soft uppercase">
                  Admin Notes
                </label>
                <textarea
                  rows={2}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  placeholder="Internal salon notes..."
                  className="mt-1.5 w-full rounded-xl border border-border bg-cream px-3.5 py-2 text-xs text-ink"
                />
                <button
                  type="button"
                  disabled={savingDrawer}
                  onClick={() =>
                    updateBookingRecord(selected.id, { admin_notes: notesDraft })
                  }
                  className="mt-2 rounded-full border border-border bg-white px-4 py-1.5 text-xs font-semibold text-ink hover:border-brand disabled:opacity-50"
                >
                  Save notes
                </button>
              </div>

              {/* Status Actions */}
              <div className="space-y-3 border-t border-border pt-4">
                <p className="text-xs font-semibold tracking-wider text-ink-soft uppercase">
                  Manage Status
                </p>
                <div className="flex flex-wrap gap-2">
                  {(["confirmed", "completed", "no_show"] as BookingStatus[]).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        disabled={savingDrawer || selected.status === st}
                        onClick={() => updateBookingRecord(selected.id, { status: st })}
                        className="rounded-full border border-brand/30 bg-cream-alt px-4 py-2 text-xs font-semibold capitalize text-brand transition hover:bg-brand hover:text-white disabled:opacity-40"
                      >
                        Mark {st.replace(/_/g, " ")}
                      </button>
                    )
                  )}
                </div>

                {selected.status !== "cancelled" && (
                  <div className="flex gap-2 pt-1">
                    <input
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      placeholder="Cancellation reason (optional)"
                      className="flex-1 rounded-xl border border-border bg-cream px-3 py-2 text-xs"
                    />
                    <button
                      type="button"
                      disabled={savingDrawer}
                      onClick={() => {
                        if (!window.confirm("Cancel this booking?")) return;
                        updateBookingRecord(selected.id, {
                          status: "cancelled",
                          cancelled_reason: cancelReason || "Cancelled by admin",
                        });
                      }}
                      className="shrink-0 rounded-xl bg-brand-deep px-4 py-2 text-xs font-semibold text-white"
                    >
                      Cancel
                    </button>
                  </div>
                )}

                <a
                  href={`/book/confirmation/${selected.reference}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand underline underline-offset-4"
                >
                  Open public appointment pass
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function PaymentsTab({ data, refresh, showToast }: TabProps) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<PaymentRecord | null>(null);
  const [refundAmountNaira, setRefundAmountNaira] = useState("");
  const [refundReason, setRefundReason] = useState("");
  const [cancelLinked, setCancelLinked] = useState(true);
  const [savingRefund, setSavingRefund] = useState(false);

  const findLinked = (p: PaymentRecord) => {
    const booking = p.booking_id
      ? data.bookings.find((b) => b.id === p.booking_id) || null
      : null;
    const order = p.order_id
      ? data.orders.find((o) => o.id === p.order_id) || null
      : null;
    return { booking, order };
  };

  function openPayment(p: PaymentRecord) {
    setSelected(p);
    const alreadyRefunded = getPaymentRefundTotal(p);
    const remaining = Math.max(0, p.amount_kobo - alreadyRefunded);
    setRefundAmountNaira(remaining > 0 ? String(Math.round(remaining / 100)) : "");
    setRefundReason("");
    setCancelLinked(true);
  }

  const statusCounts = useMemo(() => {
    const counts = {
      all: data.payments.length,
      succeeded: 0,
      pending: 0,
      refunded: 0,
      failed: 0,
    };
    for (const p of data.payments) {
      if (p.status === "succeeded") counts.succeeded++;
      if (p.status === "pending") counts.pending++;
      if (p.status === "refunded" || getPaymentRefundTotal(p) > 0) {
        counts.refunded++;
      }
      if (p.status === "failed" || p.status === "abandoned") counts.failed++;
    }
    return counts;
  }, [data.payments]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.payments
      .slice()
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .filter((p) => {
        if (statusFilter === "refunded") {
          if (p.status !== "refunded" && getPaymentRefundTotal(p) <= 0) {
            return false;
          }
        } else if (statusFilter === "failed") {
          if (p.status !== "failed" && p.status !== "abandoned") return false;
        } else if (statusFilter !== "all" && p.status !== statusFilter) {
          return false;
        }
        if (!q) return true;
        const { booking, order } = findLinked(p);
        return (
          p.id.toLowerCase().includes(q) ||
          (p.provider_payment_id || "").toLowerCase().includes(q) ||
          (p.provider_checkout_id || "").toLowerCase().includes(q) ||
          (booking?.reference || "").toLowerCase().includes(q) ||
          (booking?.customer?.name || "").toLowerCase().includes(q) ||
          (booking?.customer?.whatsapp || "").toLowerCase().includes(q) ||
          (order?.reference || "").toLowerCase().includes(q) ||
          (order?.customer?.name || "").toLowerCase().includes(q) ||
          (order?.customer?.whatsapp || "").toLowerCase().includes(q)
        );
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.payments, data.bookings, data.orders, statusFilter, search]);

  const totals = useMemo(() => getPaymentTotals(data.payments), [data.payments]);

  async function logManualRefund(e: FormEvent) {
    e.preventDefault();
    if (!selected) return;
    const amountKobo = Math.round(Number(refundAmountNaira || 0) * 100);
    if (!Number.isFinite(amountKobo) || amountKobo <= 0) {
      showToast("Enter a valid refund amount");
      return;
    }
    setSavingRefund(true);
    try {
      const res = await fetch("/api/admin/payments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selected.id,
          refund_amount_kobo: amountKobo,
          reason: refundReason.trim() || "Manual bank refund",
          mark_linked_cancelled: cancelLinked,
        }),
      });
      const body = (await res.json()) as {
        payment?: PaymentRecord;
        error?: string;
      };
      if (!res.ok || !body.payment) {
        showToast(body.error || "Could not log refund");
        return;
      }
      openPayment(body.payment);
      showToast("Manual refund logged");
      await refresh();
    } finally {
      setSavingRefund(false);
    }
  }

  async function copyText(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      showToast(`${label} copied`);
    } catch {
      showToast("Could not copy");
    }
  }

  const selectedLinks = selected ? findLinked(selected) : null;
  const selectedRefunds = selected
    ? parseManualRefunds(selected.raw_event_ids)
    : [];
  const selectedRefundTotal = selected ? getPaymentRefundTotal(selected) : 0;
  const selectedRemaining = selected
    ? Math.max(0, selected.amount_kobo - selectedRefundTotal)
    : 0;
  const selectedOtherEvents = selected
    ? (selected.raw_event_ids || []).filter(
        (eid) => !eid.startsWith("manual_refund|")
      )
    : [];

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Payments"
        count={filtered.length}
        subtitle="Track collected money, log manual bank refunds, and view Bachs details."
      />

      {/* Financial Summary */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          label="Net collected"
          value={formatNaira(totals.netCollectedKobo)}
          hint="Gross collected minus refunds"
          tone="brand"
        />
        <AdminStatCard
          label="Gross collected"
          value={formatNaira(totals.grossCollectedKobo)}
          hint={`${data.payments.filter((p) => p.status === "succeeded" || p.status === "refunded").length} paid session(s)`}
        />
        <AdminStatCard
          label="Total refunded"
          value={formatNaira(totals.totalRefundedKobo)}
          hint={`${totals.refundCount} refund${totals.refundCount === 1 ? "" : "s"} logged`}
        />
        <AdminStatCard
          label="Pending"
          value={formatNaira(totals.totalPendingKobo)}
          hint={`${statusCounts.pending} awaiting confirmation`}
        />
      </div>

      {/* One-Tap Status Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "all", label: `All (${statusCounts.all})` },
            { id: "succeeded", label: `Succeeded (${statusCounts.succeeded})` },
            { id: "pending", label: `Pending (${statusCounts.pending})` },
            { id: "refunded", label: `Refunded (${statusCounts.refunded})` },
            { id: "failed", label: `Failed (${statusCounts.failed})` },
          ] as const
        ).map((pill) => {
          const active = statusFilter === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => setStatusFilter(pill.id)}
              className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors ${
                active
                  ? "border-brand bg-brand text-white"
                  : "border-border bg-white text-ink hover:border-brand"
              }`}
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      <AdminSearchInput
        value={search}
        onChange={setSearch}
        placeholder="Search client, phone, TSS- ref, checkout or payment ID..."
      />

      <div className="overflow-hidden rounded-2xl border border-border bg-white">
        {filtered.length === 0 ? (
          <div className="p-5">
            <AdminEmptyState message="No payment records match your filters." />
          </div>
        ) : (
          <>
            {/* Mobile cards */}
            <div className="divide-y divide-border md:hidden">
              {filtered.map((p) => {
                const { booking: bk, order: ord } = findLinked(p);
                const clientName =
                  bk?.customer?.name || ord?.customer?.name || "Customer";
                const refunded = getPaymentRefundTotal(p);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => openPayment(p)}
                    className="block w-full space-y-1.5 p-4 text-left transition hover:bg-cream/60"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[15px] font-bold text-ink">
                          {formatNaira(p.amount_kobo)}
                        </p>
                        <p className="truncate text-xs font-semibold text-ink">
                          {clientName}
                        </p>
                        <p className="text-xs font-medium text-brand">
                          {bk
                            ? `Booking ${bk.reference}`
                            : ord
                            ? `Order ${ord.reference}`
                            : "Payment"}
                        </p>
                      </div>
                      <AdminStatusBadge status={p.status} />
                    </div>
                    {refunded > 0 && (
                      <p className="text-xs font-semibold text-brand">
                        Refunded: {formatNaira(refunded)}
                      </p>
                    )}
                    <p className="text-xs text-ink-soft">
                      {formatLagosDate(p.created_at)} ·{" "}
                      {formatLagosTime(p.created_at)}
                    </p>
                    <p className="truncate font-mono text-[11px] text-ink-soft">
                      {p.provider_payment_id || p.provider_checkout_id || "—"}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="border-b border-border bg-cream-alt text-[11px] font-semibold tracking-wider text-ink-soft uppercase">
                  <tr>
                    <th className="px-4 py-3">Date &amp; Time</th>
                    <th className="px-4 py-3">Client / Ref</th>
                    <th className="px-4 py-3">Amount / Refunded</th>
                    <th className="px-4 py-3">Checkout / Payment ID</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filtered.map((p) => {
                    const { booking: bk, order: ord } = findLinked(p);
                    const clientName =
                      bk?.customer?.name || ord?.customer?.name || "Customer";
                    const refunded = getPaymentRefundTotal(p);
                    return (
                      <tr
                        key={p.id}
                        onClick={() => openPayment(p)}
                        className="cursor-pointer transition hover:bg-cream/60"
                      >
                        <td className="px-4 py-3 text-xs text-ink-soft">
                          <p className="font-medium text-ink">
                            {formatLagosDate(p.created_at)}
                          </p>
                          <p>{formatLagosTime(p.created_at)}</p>
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <p className="font-semibold text-ink">{clientName}</p>
                          <p className="text-brand">
                            {bk
                              ? `Booking ${bk.reference}`
                              : ord
                              ? `Order ${ord.reference}`
                              : "—"}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <p className="font-bold text-ink">
                            {formatNaira(p.amount_kobo)}
                          </p>
                          {refunded > 0 && (
                            <p className="font-semibold text-brand">
                              -{formatNaira(refunded)} refunded
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px] text-ink-soft">
                          {p.provider_payment_id || p.provider_checkout_id || "—"}
                        </td>
                        <td className="px-4 py-3">
                          <AdminStatusBadge status={p.status} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Payment Detail Drawer */}
      <AdminDrawer
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        eyebrow={
          selected
            ? `${selected.provider.toUpperCase()} · ${selected.currency}`
            : undefined
        }
        title={selected ? formatNaira(selected.amount_kobo) : "Payment details"}
        meta={
          selected ? (
            <>
              <AdminStatusBadge status={selected.status} />
              <span className="rounded-full border border-border bg-cream px-2.5 py-1 text-[11px] font-medium text-ink-soft">
                {formatLagosDate(selected.created_at)} ·{" "}
                {formatLagosTime(selected.created_at)}
              </span>
            </>
          ) : undefined
        }
      >
        {selected && selectedLinks && (
          <>
            {/* Manual Refund Log & Form */}
            {(selected.status === "succeeded" ||
              selected.status === "refunded") && (
              <div className="space-y-3 rounded-2xl border border-border bg-cream-alt p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-brand">
                    Refunds (manual bank transfer)
                  </p>
                  <span className="text-[11px] font-semibold text-ink">
                    {formatNaira(selectedRemaining)} left
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-xl border border-border bg-white p-3 text-xs">
                  <div>
                    <p className="text-ink-soft">Paid</p>
                    <p className="font-bold text-ink">
                      {formatNaira(selected.amount_kobo)}
                    </p>
                  </div>
                  <div>
                    <p className="text-ink-soft">Refunded</p>
                    <p className="font-bold text-brand">
                      {formatNaira(selectedRefundTotal)}
                    </p>
                  </div>
                  <div>
                    <p className="text-ink-soft">Net kept</p>
                    <p className="font-bold text-ink">
                      {formatNaira(selectedRemaining)}
                    </p>
                  </div>
                </div>

                {selectedRefunds.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-soft">
                      Logged refunds ({selectedRefunds.length})
                    </p>
                    {selectedRefunds.map((r, i) => (
                      <div
                        key={`${r.raw}-${i}`}
                        className="flex items-start justify-between gap-2 rounded-xl border border-border bg-white px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="font-medium text-ink">{r.reason}</p>
                          {r.created_at && (
                            <p className="text-[11px] text-ink-soft">
                              {formatLagosDate(r.created_at)} ·{" "}
                              {formatLagosTime(r.created_at)}
                            </p>
                          )}
                        </div>
                        <span className="shrink-0 font-bold text-brand">
                          -{formatNaira(r.amount_kobo)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {selectedRemaining > 0 && (
                  <form onSubmit={logManualRefund} className="space-y-2.5 pt-1">
                    <p className="text-[11px] text-ink-soft">
                      After sending the refund from your bank account, log it
                      here so your totals stay accurate.
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <input
                        type="number"
                        required
                        min={1}
                        max={Math.round(selectedRemaining / 100)}
                        value={refundAmountNaira}
                        onChange={(e) => setRefundAmountNaira(e.target.value)}
                        placeholder="Amount refunded (₦)"
                        className="w-full rounded-xl border border-border bg-white px-3 py-2 text-sm text-ink outline-none focus:border-brand"
                      />
                      <input
                        type="text"
                        value={refundReason}
                        onChange={(e) => setRefundReason(e.target.value)}
                        placeholder="Reason / bank transfer ref"
                        className="w-full rounded-xl border border-border bg-white px-3 py-2 text-sm text-ink outline-none focus:border-brand"
                      />
                    </div>
                    {(selectedLinks.booking || selectedLinks.order) && (
                      <label className="flex items-center gap-2 text-xs text-ink">
                        <input
                          type="checkbox"
                          checked={cancelLinked}
                          onChange={(e) => setCancelLinked(e.target.checked)}
                          className="accent-brand"
                        />
                        {selectedLinks.booking
                          ? "Also cancel linked booking"
                          : "Also mark linked order refunded (on full refund)"}
                      </label>
                    )}
                    <button
                      type="submit"
                      disabled={savingRefund}
                      className={primaryBtnClass}
                    >
                      {savingRefund ? "Logging..." : "Log manual refund"}
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* Linked Booking */}
            {selectedLinks.booking && (
              <div className="space-y-3 rounded-2xl border border-border bg-cream p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-brand">
                      Linked booking
                    </p>
                    <p className="mt-0.5 text-base font-bold text-ink">
                      {selectedLinks.booking.customer?.name || "Client"}
                    </p>
                    <p className="text-xs font-semibold text-brand">
                      {selectedLinks.booking.reference}
                    </p>
                  </div>
                  <AdminStatusBadge status={selectedLinks.booking.status} />
                </div>

                <div className="space-y-1 text-xs text-ink-soft">
                  <p>
                    <span className="font-semibold text-ink">Appointment:</span>{" "}
                    {formatLagosDate(selectedLinks.booking.start_at)} at{" "}
                    {formatLagosTime(selectedLinks.booking.start_at)}
                  </p>
                  <p>
                    <span className="font-semibold text-ink">Stylist:</span>{" "}
                    {selectedLinks.booking.staff?.name || "Unassigned"}
                  </p>
                  {selectedLinks.booking.customer?.whatsapp && (
                    <p>
                      <span className="font-semibold text-ink">WhatsApp:</span>{" "}
                      {selectedLinks.booking.customer.whatsapp}
                    </p>
                  )}
                  {selectedLinks.booking.customer?.email && (
                    <p>
                      <span className="font-semibold text-ink">Email:</span>{" "}
                      {selectedLinks.booking.customer.email}
                    </p>
                  )}
                </div>

                {selectedLinks.booking.services &&
                  selectedLinks.booking.services.length > 0 && (
                    <div className="space-y-1.5 border-t border-border pt-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-soft">
                        Services
                      </p>
                      {selectedLinks.booking.services.map((s) => (
                        <div
                          key={s.id}
                          className="flex items-center justify-between gap-2 text-xs"
                        >
                          <span className="text-ink">
                            {s.name_snapshot}
                            {(s.people_snapshot || 1) > 1
                              ? ` × ${s.people_snapshot}`
                              : ""}
                          </span>
                          <span className="font-semibold text-ink">
                            {s.price_snapshot_kobo
                              ? formatNaira(
                                  s.price_snapshot_kobo *
                                    (s.people_snapshot || 1)
                                )
                              : "—"}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                <div className="grid grid-cols-3 gap-2 border-t border-border pt-3 text-xs">
                  <div>
                    <p className="text-ink-soft">Total</p>
                    <p className="font-bold text-ink">
                      {formatNaira(selectedLinks.booking.total_kobo)}
                    </p>
                  </div>
                  <div>
                    <p className="text-ink-soft">Paid</p>
                    <p className="font-bold text-brand">
                      {formatNaira(selectedLinks.booking.amount_paid_kobo)}
                    </p>
                  </div>
                  <div>
                    <p className="text-ink-soft">Balance</p>
                    <p className="font-bold text-ink">
                      {formatNaira(
                        Math.max(
                          0,
                          selectedLinks.booking.total_kobo -
                            selectedLinks.booking.amount_paid_kobo
                        )
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {selectedLinks.booking.customer?.whatsapp && (
                    <a
                      href={`https://wa.me/${selectedLinks.booking.customer.whatsapp.replace(
                        /[^0-9]/g,
                        ""
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={primaryBtnClass}
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp client
                    </a>
                  )}
                  <a
                    href={`/book/confirmation/${selectedLinks.booking.reference}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={secondaryBtnClass}
                  >
                    Appointment pass
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            )}

            {/* Linked Order */}
            {selectedLinks.order && (
              <div className="space-y-3 rounded-2xl border border-border bg-cream p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-brand">
                      Linked shop order
                    </p>
                    <p className="mt-0.5 text-base font-bold text-ink">
                      {selectedLinks.order.customer?.name || "Customer"}
                    </p>
                    <p className="text-xs font-semibold text-brand">
                      {selectedLinks.order.reference}
                    </p>
                  </div>
                  <AdminStatusBadge status={selectedLinks.order.status} />
                </div>

                <div className="space-y-1 text-xs text-ink-soft">
                  <p>
                    <span className="font-semibold text-ink">Fulfilment:</span>{" "}
                    {selectedLinks.order.fulfilment === "delivery"
                      ? "Delivery"
                      : "Pickup at salon"}
                  </p>
                  {selectedLinks.order.delivery_address && (
                    <p>
                      <span className="font-semibold text-ink">Address:</span>{" "}
                      {selectedLinks.order.delivery_address}
                    </p>
                  )}
                  {selectedLinks.order.customer?.whatsapp && (
                    <p>
                      <span className="font-semibold text-ink">WhatsApp:</span>{" "}
                      {selectedLinks.order.customer.whatsapp}
                    </p>
                  )}
                </div>

                {selectedLinks.order.items &&
                  selectedLinks.order.items.length > 0 && (
                    <div className="space-y-1.5 border-t border-border pt-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-soft">
                        Items
                      </p>
                      {selectedLinks.order.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-2 text-xs"
                        >
                          <span className="text-ink">
                            {item.name_snapshot} × {item.quantity}
                          </span>
                          <span className="font-semibold text-ink">
                            {formatNaira(item.unit_price_kobo * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                {selectedLinks.order.customer?.whatsapp && (
                  <a
                    href={`https://wa.me/${selectedLinks.order.customer.whatsapp.replace(
                      /[^0-9]/g,
                      ""
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={primaryBtnClass}
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp customer
                  </a>
                )}
              </div>
            )}

            {/* Technical / Reconciliation Details */}
            <div className="space-y-3 rounded-2xl border border-border bg-white p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-soft">
                Reconciliation details
              </p>

              {(
                [
                  { label: "Internal ID", value: selected.id },
                  {
                    label: "Bachs checkout ID",
                    value: selected.provider_checkout_id || "—",
                  },
                  {
                    label: "Bachs payment ID",
                    value: selected.provider_payment_id || "—",
                  },
                ] as const
              ).map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border bg-cream px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-soft">
                      {row.label}
                    </p>
                    <p className="truncate font-mono text-xs text-ink">
                      {row.value}
                    </p>
                  </div>
                  {row.value !== "—" && (
                    <button
                      type="button"
                      onClick={() => copyText(row.value, row.label)}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-white text-ink-soft hover:border-brand hover:text-brand"
                      aria-label={`Copy ${row.label}`}
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}

              <div className="grid grid-cols-2 gap-2 pt-1 text-xs text-ink-soft">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider">
                    Created
                  </p>
                  <p className="text-ink">
                    {formatLagosDate(selected.created_at)} ·{" "}
                    {formatLagosTime(selected.created_at)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wider">
                    Updated
                  </p>
                  <p className="text-ink">
                    {formatLagosDate(selected.updated_at)} ·{" "}
                    {formatLagosTime(selected.updated_at)}
                  </p>
                </div>
              </div>

              {selectedOtherEvents.length > 0 && (
                <div className="border-t border-border pt-3">
                  <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink-soft">
                    Webhook events ({selectedOtherEvents.length})
                  </p>
                  <div className="space-y-1">
                    {selectedOtherEvents.map((eid) => (
                      <p
                        key={eid}
                        className="truncate rounded-lg bg-cream px-2.5 py-1.5 font-mono text-[11px] text-ink-soft"
                      >
                        {eid}
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </AdminDrawer>
    </div>
  );
}
