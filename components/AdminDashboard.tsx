"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  CalendarDays,
  CheckCircle2,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  RefreshCw,
} from "lucide-react";
import {
  formatLagosDate,
  formatLagosTime,
  formatNaira,
  toLagosDateString,
} from "@/lib/format";
import { getPaymentTotals } from "@/lib/refunds";
import { AdminSidebar } from "./admin/AdminSidebar";
import { BookingsTab, PaymentsTab } from "./admin/BookingsAndPayments";
import {
  CafeTab,
  DiscountsTab,
  ServicesTab,
  StaffTab,
} from "./admin/CatalogueTabs";
import {
  MessagesTab,
  OrdersTab,
  SettingsTab,
  ShopTab,
} from "./admin/CommerceAndInboxTabs";
import { NewsletterStudio } from "./admin/NewsletterStudio";
import {
  type AdminTab,
  type OverviewPayload,
} from "./admin/types";
import {
  AdminCard,
  AdminEmptyState,
  AdminSearchInput,
  AdminStatCard,
  AdminStatusBadge,
  primaryBtnClass,
  secondaryBtnClass,
} from "./admin/ui";

export default function AdminDashboard({
  initialAuthed,
}: {
  initialAuthed: boolean;
}) {
  const [authed, setAuthed] = useState(initialAuthed);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>("Overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [data, setData] = useState<OverviewPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4500);
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview");
      if (res.status === 401) {
        setAuthed(false);
        return;
      }
      if (res.ok) {
        setData((await res.json()) as OverviewPayload);
      } else {
        showToast("Could not refresh data");
      }
    } catch {
      showToast("Network error while refreshing");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (authed) refresh();
  }, [authed, refresh]);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const body = (await res.json()) as { error?: string };
      if (!res.ok) {
        setLoginError(body.error || "Login failed.");
        return;
      }
      setAuthed(true);
      setLoginPassword("");
    } catch {
      setLoginError("Could not reach the server.");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthed(false);
    setData(null);
    setMobileNavOpen(false);
  }

  const badges = useMemo(() => {
    if (!data) return {} as Partial<Record<AdminTab, number>>;
    const pendingBookings = data.bookings.filter(
      (b) => b.status === "pending_payment" || b.status === "pending_approval"
    ).length;
    const openOrders = data.orders.filter(
      (o) => o.status === "paid" || o.status === "pending_payment"
    ).length;
    const unreadMessages = data.messages.filter((m) => !m.read).length;
    return {
      Bookings: pendingBookings,
      Orders: openOrders,
      Messages: unreadMessages,
    };
  }, [data]);

  function selectTab(next: AdminTab) {
    setTab(next);
    setMobileNavOpen(false);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  if (!authed) {
    return (
      <div className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-5 py-16">
        <div className="rounded-3xl border border-border bg-white p-7 shadow-sm sm:p-9">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand">
            The Salon Sisters NG
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-ink">
            Admin sign in
          </h1>
          <p className="mt-2 text-sm text-ink-soft">
            Manage bookings, payments, services, staff hours, shop orders, and
            site settings.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-soft">
                Email
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="admin@thesalonsistersng.com"
                className="w-full rounded-xl border border-border bg-cream px-4 py-3 text-sm text-ink outline-none focus:border-brand"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-soft">
                Password
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-xl border border-border bg-cream px-4 py-3 text-sm text-ink outline-none focus:border-brand"
              />
            </div>

            {loginError && (
              <p className="rounded-xl border border-brand/25 bg-cream-alt px-3.5 py-2.5 text-xs font-medium text-brand">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-full bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-brand-hover disabled:opacity-60"
            >
              {loggingIn ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link
              href="/"
              className="text-xs font-medium text-ink-soft hover:text-brand"
            >
              Back to website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      {/* Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-4 right-4 z-[60] flex items-center justify-between gap-3 rounded-2xl border border-brand/20 bg-brand-deep px-5 py-3.5 text-sm font-semibold text-white shadow-xl sm:left-auto sm:right-6 sm:max-w-md lg:bottom-6"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-cream-alt" />
            <span className="leading-snug">{toast}</span>
          </div>
          <button
            type="button"
            onClick={() => setToast("")}
            className="shrink-0 text-xs font-medium text-cream-alt underline underline-offset-2"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Mobile Header */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-white px-4 py-3 lg:hidden">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-cream text-ink"
            aria-label="Open admin menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand">
              TSS Admin
            </p>
            <p className="truncate font-serif text-lg font-bold leading-tight text-ink">
              {tab}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => refresh()}
            disabled={loading}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-cream text-ink hover:border-brand disabled:opacity-60"
            aria-label="Refresh dashboard"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-white px-3 text-xs font-semibold text-brand hover:bg-cream-alt"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </div>

      {/* Mobile Slide-Over Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <button
            type="button"
            className="fixed inset-0 bg-brand-deep/40"
            aria-label="Close menu"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] shadow-xl">
            <AdminSidebar
              tab={tab}
              badges={badges}
              email={data?.session.email}
              onSelect={selectTab}
              onLogout={handleLogout}
              onCloseMobile={() => setMobileNavOpen(false)}
            />
          </aside>
        </div>
      )}

      <div className="flex min-h-screen w-full">
        {/* Desktop Sidebar */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-border bg-white lg:block">
          <AdminSidebar
            tab={tab}
            badges={badges}
            email={data?.session.email}
            onSelect={selectTab}
            onLogout={handleLogout}
          />
        </aside>

        {/* Main Workspace */}
        <main className="min-w-0 flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-7 lg:pb-8">
          {/* Desktop Top Strip */}
          <div className="mb-6 hidden items-center justify-between gap-4 border-b border-border pb-4 lg:flex">
            <div>
              <h1 className="font-serif text-3xl font-bold text-ink">{tab}</h1>
            </div>
            <div className="flex items-center gap-2.5">
              {data && (
                <div className="flex items-center gap-1.5">
                  <StatusPill
                    label="Database"
                    ok={data.integrations.supabase}
                  />
                  <StatusPill
                    label={
                      data.integrations.bachs
                        ? data.integrations.bachsSandbox
                          ? "Bachs test"
                          : "Bachs live"
                        : "Bachs off"
                    }
                    ok={data.integrations.bachs}
                  />
                  <StatusPill label="Email" ok={data.integrations.resend} />
                </div>
              )}
              <button
                type="button"
                onClick={() => refresh()}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-ink hover:border-brand disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                />
                Refresh
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-brand hover:bg-cream-alt"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </button>
            </div>
          </div>

          {!data ? (
            <div className="rounded-3xl border border-border bg-white p-10 text-center">
              <p className="text-sm text-ink-soft">
                {loading ? "Loading dashboard..." : "No data loaded yet."}
              </p>
            </div>
          ) : (
            <>
              {tab === "Overview" && (
                <OverviewTab
                  data={data}
                  onNavigate={selectTab}
                  refresh={refresh}
                  showToast={showToast}
                />
              )}
              {tab === "Bookings" && (
                <BookingsTab
                  data={data}
                  refresh={refresh}
                  showToast={showToast}
                />
              )}
              {tab === "Payments" && (
                <PaymentsTab
                  data={data}
                  refresh={refresh}
                  showToast={showToast}
                />
              )}
              {tab === "Services" && (
                <ServicesTab
                  data={data}
                  refresh={refresh}
                  showToast={showToast}
                />
              )}
              {tab === "Staff" && (
                <StaffTab
                  data={data}
                  refresh={refresh}
                  showToast={showToast}
                />
              )}
              {tab === "Discounts" && (
                <DiscountsTab
                  data={data}
                  refresh={refresh}
                  showToast={showToast}
                />
              )}
              {tab === "Shop" && (
                <ShopTab
                  data={data}
                  refresh={refresh}
                  showToast={showToast}
                />
              )}
              {tab === "Orders" && (
                <OrdersTab
                  data={data}
                  refresh={refresh}
                  showToast={showToast}
                />
              )}
              {tab === "TSS Café" && (
                <CafeTab
                  data={data}
                  refresh={refresh}
                  showToast={showToast}
                />
              )}
              {tab === "Newsletter" && (
                <NewsletterStudio
                  data={data}
                  refresh={refresh}
                  showToast={showToast}
                />
              )}
              {tab === "Messages" && (
                <MessagesTab
                  data={data}
                  refresh={refresh}
                  showToast={showToast}
                />
              )}
              {tab === "Settings" && (
                <SettingsTab
                  data={data}
                  refresh={refresh}
                  showToast={showToast}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Mobile Sticky Bottom Navigation */}
      <nav
        aria-label="Admin quick navigation"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-border bg-white lg:hidden"
      >
        {(
          [
            { id: "Overview", label: "Home", icon: LayoutDashboard },
            { id: "Bookings", label: "Bookings", icon: CalendarDays },
            { id: "Payments", label: "Payments", icon: CreditCard },
            { id: "Orders", label: "Orders", icon: Package },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          const count = badges[item.id] || 0;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectTab(item.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 py-2.5 text-[10px] font-semibold ${
                active ? "text-brand" : "text-ink-soft"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
              {count > 0 && (
                <span className="absolute right-2.5 top-1.5 min-w-[16px] rounded-full bg-brand px-1 text-center text-[9px] font-bold text-white">
                  {count}
                </span>
              )}
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 py-2.5 text-[10px] font-semibold text-ink-soft"
        >
          <Menu className="h-5 w-5" />
          <span>Menu</span>
        </button>
      </nav>
    </div>
  );
}

function StatusPill({ label, ok }: { label: string; ok: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
        ok
          ? "border-brand/25 bg-cream-alt text-brand"
          : "border-border bg-white text-ink-soft"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          ok ? "bg-brand" : "bg-border"
        }`}
      />
      {label}
    </span>
  );
}

function OverviewTab({
  data,
  onNavigate,
  refresh,
  showToast,
}: {
  data: OverviewPayload;
  onNavigate: (tab: AdminTab) => void;
  refresh: () => Promise<void>;
  showToast: (msg: string) => void;
}) {
  const [quickQuery, setQuickQuery] = useState("");
  const [busyBookingId, setBusyBookingId] = useState<string | null>(null);

  const quickMatches = useMemo(() => {
    const q = quickQuery.trim().toLowerCase();
    if (!q) return [];
    return data.bookings
      .filter(
        (b) =>
          b.reference.toLowerCase().includes(q) ||
          (b.customer?.name || "").toLowerCase().includes(q) ||
          (b.customer?.whatsapp || "").toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [data.bookings, quickQuery]);

  function isCheckedIn(notes?: string) {
    return (notes || "").includes("[CHECKED IN");
  }

  async function handleCheckIn(bookingId: string, existingNotes = "") {
    setBusyBookingId(bookingId);
    try {
      const time = formatLagosTime(new Date().toISOString());
      const nextNotes = existingNotes.trim()
        ? `${existingNotes.trim()}\n[CHECKED IN ${time}]`
        : `[CHECKED IN ${time}]`;
      const res = await fetch("/api/admin/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: bookingId, admin_notes: nextNotes }),
      });
      if (res.ok) {
        showToast("Client checked in");
        await refresh();
      } else {
        showToast("Could not check client in");
      }
    } finally {
      setBusyBookingId(null);
    }
  }

  async function handleCheckOut(bookingId: string, existingNotes = "") {
    setBusyBookingId(bookingId);
    try {
      const time = formatLagosTime(new Date().toISOString());
      const nextNotes = existingNotes.trim()
        ? `${existingNotes.trim()}\n[CHECKED OUT ${time}]`
        : `[CHECKED OUT ${time}]`;
      const res = await fetch("/api/admin/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: bookingId,
          status: "completed",
          admin_notes: nextNotes,
        }),
      });
      if (res.ok) {
        showToast("Client checked out (Completed)");
        await refresh();
      } else {
        showToast("Could not check client out");
      }
    } finally {
      setBusyBookingId(null);
    }
  }

  const todayStr = toLagosDateString(new Date());
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const tomorrowStr = toLagosDateString(tomorrow);

  const todayBookings = data.bookings
    .filter((b) => toLagosDateString(new Date(b.start_at)) === todayStr)
    .sort((a, b) => a.start_at.localeCompare(b.start_at));

  const tomorrowBookings = data.bookings
    .filter((b) => toLagosDateString(new Date(b.start_at)) === tomorrowStr)
    .sort((a, b) => a.start_at.localeCompare(b.start_at));

  const pendingBookings = data.bookings.filter(
    (b) => b.status === "pending_payment" || b.status === "pending_approval"
  ).length;

  const paymentTotals = getPaymentTotals(data.payments);

  const recentOrders = data.orders
    .slice()
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 5);

  const lowStockProducts = data.products.filter(
    (p) => p.active && typeof p.stock === "number" && p.stock <= 5
  );

  const unreadMessages = data.messages.filter((m) => !m.read).length;

  return (
    <div className="space-y-6">
      {/* Integration Status (mobile) */}
      <div className="flex flex-wrap gap-1.5 lg:hidden">
        <StatusPill label="Database" ok={data.integrations.supabase} />
        <StatusPill
          label={
            data.integrations.bachs
              ? data.integrations.bachsSandbox
                ? "Bachs test"
                : "Bachs live"
              : "Bachs off"
          }
          ok={data.integrations.bachs}
        />
        <StatusPill label="Email" ok={data.integrations.resend} />
      </div>

      {/* Quick Front-Desk Booking Lookup */}
      <AdminCard>
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand">
              Quick check-in lookup
            </p>
            <button
              type="button"
              onClick={() => onNavigate("Bookings")}
              className="text-xs font-semibold text-brand hover:underline"
            >
              Open bookings
            </button>
          </div>
          <AdminSearchInput
            value={quickQuery}
            onChange={setQuickQuery}
            placeholder="Type client name, phone, or TSS- reference..."
          />
          {quickQuery.trim() !== "" && (
            <div className="divide-y divide-border rounded-xl border border-border bg-cream px-3">
              {quickMatches.length === 0 ? (
                <p className="py-3 text-center text-xs text-ink-soft">
                  No booking found for &ldquo;{quickQuery}&rdquo;.
                </p>
              ) : (
                quickMatches.map((b) => {
                  const present = isCheckedIn(b.admin_notes);
                  const canAct =
                    b.status !== "completed" &&
                    b.status !== "cancelled" &&
                    b.status !== "expired" &&
                    b.status !== "no_show";
                  const busy = busyBookingId === b.id;

                  return (
                    <div
                      key={b.id}
                      className="space-y-2.5 py-3 text-left"
                    >
                      <button
                        type="button"
                        onClick={() => onNavigate("Bookings")}
                        className="flex w-full items-start justify-between gap-2 text-left"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-ink">
                            {b.customer?.name || "Client"} · {b.reference}
                          </p>
                          <p className="truncate text-xs text-ink-soft">
                            {formatLagosDate(b.start_at)} ·{" "}
                            {formatLagosTime(b.start_at)} ·{" "}
                            {b.staff?.name || "Stylist"}
                          </p>
                        </div>
                        <AdminStatusBadge
                          status={
                            present && b.status !== "completed"
                              ? "confirmed"
                              : b.status
                          }
                          label={
                            present && b.status !== "completed"
                              ? "In salon"
                              : undefined
                          }
                        />
                      </button>

                      {canAct && (
                        <div className="flex flex-wrap gap-2">
                          {!present ? (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                handleCheckIn(b.id, b.admin_notes || "")
                              }
                              className="flex-1 rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover disabled:opacity-60"
                            >
                              {busy ? "Updating..." : "Check in (Present)"}
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() =>
                                handleCheckOut(b.id, b.admin_notes || "")
                              }
                              className="flex-1 rounded-full bg-brand-deep px-4 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-60"
                            >
                              {busy ? "Updating..." : "Check out (Done)"}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onNavigate("Bookings")}
                            className="rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-ink hover:border-brand"
                          >
                            Details
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </AdminCard>

      {/* KPI Strip */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          label="Net collected"
          value={formatNaira(paymentTotals.netCollectedKobo)}
          hint={
            paymentTotals.totalRefundedKobo > 0
              ? `${formatNaira(paymentTotals.totalRefundedKobo)} refunded (${paymentTotals.refundCount})`
              : `${data.payments.filter((p) => p.status === "succeeded").length} paid records`
          }
          tone="brand"
          onClick={() => onNavigate("Payments")}
        />
        <AdminStatCard
          label="Today's appointments"
          value={todayBookings.length}
          hint={`${tomorrowBookings.length} tomorrow`}
          onClick={() => onNavigate("Bookings")}
        />
        <AdminStatCard
          label="Pending / awaiting pay"
          value={pendingBookings}
          hint={`${data.bookings.length} total bookings`}
          onClick={() => onNavigate("Bookings")}
        />
        <AdminStatCard
          label="Inbox & alerts"
          value={unreadMessages}
          hint={`${lowStockProducts.length} low-stock item${lowStockProducts.length === 1 ? "" : "s"} · ${data.subscribers.length} subscribers`}
          onClick={() => onNavigate(unreadMessages > 0 ? "Messages" : "Shop")}
        />
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onNavigate("Bookings")}
          className={primaryBtnClass}
        >
          Manage bookings
        </button>
        <button
          type="button"
          onClick={() => onNavigate("Services")}
          className={secondaryBtnClass}
        >
          Edit services
        </button>
        <button
          type="button"
          onClick={() => onNavigate("Staff")}
          className={secondaryBtnClass}
        >
          Staff schedules
        </button>
        <button
          type="button"
          onClick={() => onNavigate("Shop")}
          className={secondaryBtnClass}
        >
          Shop products
        </button>
        <button
          type="button"
          onClick={() => onNavigate("Settings")}
          className={secondaryBtnClass}
        >
          Retention &amp; hours
        </button>
      </div>

      {/* Today & Tomorrow Schedules */}
      <div className="grid gap-5 xl:grid-cols-2">
        <AdminCard>
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-serif text-xl font-bold text-ink">Today</h3>
              <p className="text-xs text-ink-soft">
                {formatLagosDate(new Date().toISOString())}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("Bookings")}
              className="text-xs font-semibold text-brand hover:underline"
            >
              View all
            </button>
          </div>
          {todayBookings.length === 0 ? (
            <AdminEmptyState message="No appointments booked for today yet." />
          ) : (
            <div className="divide-y divide-border">
              {todayBookings.slice(0, 6).map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => onNavigate("Bookings")}
                  className="flex w-full items-center justify-between gap-3 py-3 text-left hover:bg-cream/60"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {b.customer?.name || "Client"} · {b.reference}
                    </p>
                    <p className="truncate text-xs text-ink-soft">
                      {formatLagosTime(b.start_at)} ·{" "}
                      {b.staff?.name || "Stylist"} ·{" "}
                      {(b.services || [])
                        .map((s) => s.name_snapshot)
                        .join(", ")}
                    </p>
                  </div>
                  <AdminStatusBadge status={b.status} />
                </button>
              ))}
            </div>
          )}
        </AdminCard>

        <AdminCard>
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h3 className="font-serif text-xl font-bold text-ink">
                Tomorrow
              </h3>
              <p className="text-xs text-ink-soft">
                {formatLagosDate(tomorrow.toISOString())}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("Bookings")}
              className="text-xs font-semibold text-brand hover:underline"
            >
              View all
            </button>
          </div>
          {tomorrowBookings.length === 0 ? (
            <AdminEmptyState message="Nothing booked for tomorrow yet." />
          ) : (
            <div className="divide-y divide-border">
              {tomorrowBookings.slice(0, 6).map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => onNavigate("Bookings")}
                  className="flex w-full items-center justify-between gap-3 py-3 text-left hover:bg-cream/60"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {b.customer?.name || "Client"} · {b.reference}
                    </p>
                    <p className="truncate text-xs text-ink-soft">
                      {formatLagosTime(b.start_at)} ·{" "}
                      {b.staff?.name || "Stylist"} ·{" "}
                      {(b.services || [])
                        .map((s) => s.name_snapshot)
                        .join(", ")}
                    </p>
                  </div>
                  <AdminStatusBadge status={b.status} />
                </button>
              ))}
            </div>
          )}
        </AdminCard>
      </div>

      {/* Recent Orders & Low Stock */}
      <div className="grid gap-5 xl:grid-cols-2">
        <AdminCard>
          <div className="mb-4 flex items-center justify-between gap-2">
            <h3 className="font-serif text-xl font-bold text-ink">
              Recent orders
            </h3>
            <button
              type="button"
              onClick={() => onNavigate("Orders")}
              className="text-xs font-semibold text-brand hover:underline"
            >
              Manage orders
            </button>
          </div>
          {recentOrders.length === 0 ? (
            <AdminEmptyState message="No shop orders yet." />
          ) : (
            <div className="divide-y divide-border">
              {recentOrders.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => onNavigate("Orders")}
                  className="flex w-full items-center justify-between gap-3 py-3 text-left hover:bg-cream/60"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {o.reference} · {o.customer?.name || "Customer"}
                    </p>
                    <p className="text-xs text-ink-soft">
                      {formatNaira(o.total_kobo)} ·{" "}
                      {o.fulfilment === "delivery" ? "Delivery" : "Pickup"}
                    </p>
                  </div>
                  <AdminStatusBadge status={o.status} />
                </button>
              ))}
            </div>
          )}
        </AdminCard>

        <AdminCard>
          <div className="mb-4 flex items-center justify-between gap-2">
            <h3 className="font-serif text-xl font-bold text-ink">
              Low-stock alerts
            </h3>
            <button
              type="button"
              onClick={() => onNavigate("Shop")}
              className="text-xs font-semibold text-brand hover:underline"
            >
              View shop
            </button>
          </div>
          {lowStockProducts.length === 0 ? (
            <AdminEmptyState message="All active products have healthy stock levels." />
          ) : (
            <div className="divide-y divide-border">
              {lowStockProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {p.name}
                    </p>
                    <p className="text-xs text-ink-soft">
                      {formatNaira(p.price_kobo)}
                    </p>
                  </div>
                  <AdminStatusBadge
                    status={p.stock === 0 ? "cancelled" : "pending"}
                    label={p.stock === 0 ? "Out of stock" : `${p.stock} left`}
                  />
                </div>
              ))}
            </div>
          )}
        </AdminCard>
      </div>
    </div>
  );
}
