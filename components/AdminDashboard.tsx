"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Check,
  Download,
  LogOut,
  Plus,
  Trash2,
} from "lucide-react";
import {
  formatLagosDate,
  formatLagosTime,
  formatNaira,
  toLagosDateString,
} from "@/lib/format";
import type {
  BookingRecord,
  CafeCategoryRecord,
  CafeItemRecord,
  ContactMessageRecord,
  DiscountCodeRecord,
  NewsletterSubscriberRecord,
  OrderRecord,
  PaymentRecord,
  ProductRecord,
  ScheduleExceptionRecord,
  ServiceRecord,
  SiteSettings,
  StaffRecord,
  StaffScheduleRecord,
} from "@/lib/types";

type OverviewPayload = {
  session: { email: string; role: string };
  integrations: {
    supabase: boolean;
    bachs: boolean;
    bachsSandbox: boolean;
    resend: boolean;
  };
  settings: SiteSettings;
  services: ServiceRecord[];
  staff: StaffRecord[];
  schedules: StaffScheduleRecord[];
  exceptions: ScheduleExceptionRecord[];
  bookings: BookingRecord[];
  products: ProductRecord[];
  orders: OrderRecord[];
  payments: PaymentRecord[];
  cafe: { categories: CafeCategoryRecord[]; items: CafeItemRecord[] };
  subscribers: NewsletterSubscriberRecord[];
  messages: ContactMessageRecord[];
  discountCodes: DiscountCodeRecord[];
};

const TABS = [
  "Overview",
  "Bookings",
  "Services",
  "Staff",
  "Discounts",
  "Shop",
  "Orders",
  "TSS Café",
  "Newsletter",
  "Messages",
  "Settings",
] as const;

type Tab = (typeof TABS)[number];

export default function AdminDashboard({ initialAuthed }: { initialAuthed: boolean }) {
  const [authed, setAuthed] = useState(initialAuthed);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [tab, setTab] = useState<Tab>("Overview");
  const [data, setData] = useState<OverviewPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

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
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authed) refresh();
  }, [authed, refresh]);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setLoginError("");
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
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthed(false);
    setData(null);
  }

  if (!authed) {
    return (
      <div className="mx-auto max-w-md px-4 py-20">
        <div className="rounded-3xl border border-border bg-white p-8">
          <p className="text-xs font-semibold tracking-wider text-brand uppercase">
            Owner Access
          </p>
          <h1 className="mt-1.5 font-serif text-3xl font-bold text-ink">
            Admin login
          </h1>
          <p className="mt-2 text-sm text-ink-soft">
            Sign in to manage bookings, services, staff, TSS Café, products, and
            settings.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Email (optional)
              </label>
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="owner@thesalonsisters.ng"
                className="w-full rounded-xl border border-border bg-cream px-4 py-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-ink">
                Admin password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full rounded-xl border border-border bg-cream px-4 py-3 text-sm"
              />
            </div>
            {loginError && (
              <p className="text-xs font-medium text-brand">{loginError}</p>
            )}
            <button
              type="submit"
              className="w-full rounded-full bg-brand py-3 text-sm font-semibold text-white transition hover:bg-brand-hover"
            >
              Sign in
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <p className="text-xs font-semibold tracking-wider text-brand uppercase">
            Dashboard
          </p>
          <h1 className="font-serif text-2xl font-bold text-ink sm:text-3xl">
            The Salon Sisters NG
          </h1>
        </div>
        <div className="flex items-center gap-3">
          {toast && (
            <span className="inline-flex items-center gap-1 rounded-full bg-cream-alt px-3 py-1.5 text-xs font-semibold text-brand">
              <Check className="h-3.5 w-3.5" />
              {toast}
            </span>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-ink hover:border-brand"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-5 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
              tab === t
                ? "bg-brand text-white"
                : "border border-border bg-white text-ink-soft hover:border-brand hover:text-brand"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {!data || loading ? (
        <p className="py-12 text-center text-sm text-ink-soft">Loading dashboard...</p>
      ) : (
        <div className="mt-6">
          {tab === "Overview" && <OverviewTab data={data} setTab={setTab} />}
          {tab === "Bookings" && (
            <BookingsTab data={data} refresh={refresh} showToast={showToast} />
          )}
          {tab === "Services" && (
            <ServicesTab data={data} refresh={refresh} showToast={showToast} />
          )}
          {tab === "Staff" && (
            <StaffTab data={data} refresh={refresh} showToast={showToast} />
          )}
          {tab === "Discounts" && (
            <DiscountsTab data={data} refresh={refresh} showToast={showToast} />
          )}
          {tab === "Shop" && (
            <ShopTab data={data} refresh={refresh} showToast={showToast} />
          )}
          {tab === "Orders" && (
            <OrdersTab data={data} refresh={refresh} showToast={showToast} />
          )}
          {tab === "TSS Café" && (
            <CafeTab data={data} refresh={refresh} showToast={showToast} />
          )}
          {tab === "Newsletter" && (
            <NewsletterTab data={data} refresh={refresh} showToast={showToast} />
          )}
          {tab === "Messages" && (
            <MessagesTab data={data} refresh={refresh} showToast={showToast} />
          )}
          {tab === "Settings" && (
            <SettingsTab data={data} refresh={refresh} showToast={showToast} />
          )}
        </div>
      )}
    </div>
  );
}

function OverviewTab({
  data,
  setTab,
}: {
  data: OverviewPayload;
  setTab: (t: Tab) => void;
}) {
  const todayStr = toLagosDateString();
  const tomorrowStr = toLagosDateString(new Date(Date.now() + 86400000));
  const todayBookings = data.bookings.filter(
    (b) => toLagosDateString(new Date(b.start_at)) === todayStr && b.status !== "cancelled"
  );
  const tomorrowBookings = data.bookings.filter(
    (b) => toLagosDateString(new Date(b.start_at)) === tomorrowStr && b.status !== "cancelled"
  );
  const pending = data.bookings.filter(
    (b) => b.status === "pending_payment" || b.status === "pending_approval"
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Today's bookings" value={todayBookings.length} onClick={() => setTab("Bookings")} />
        <StatCard label="Tomorrow" value={tomorrowBookings.length} onClick={() => setTab("Bookings")} />
        <StatCard label="Pending / unpaid" value={pending.length} onClick={() => setTab("Bookings")} />
        <StatCard label="Newsletter list" value={data.subscribers.length} onClick={() => setTab("Newsletter")} />
      </div>

      <div className="rounded-2xl border border-border bg-white p-5">
        <h2 className="font-serif text-lg font-bold text-ink">
          System connections
        </h2>
        <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
          <Badge ok={data.integrations.supabase} label={data.integrations.supabase ? "Database: Supabase live" : "Database: Local preview store"} />
          <Badge
            ok={data.integrations.bachs}
            label={
              data.integrations.bachs
                ? data.integrations.bachsSandbox
                  ? "Bachs: Sandbox ready"
                  : "Bachs: Live"
                : "Bachs: Not configured (pay-at-salon active)"
            }
          />
          <Badge ok={data.integrations.resend} label={data.integrations.resend ? "Email: Resend connected" : "Email: Not configured"} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-cream-alt p-5">
          <h3 className="font-serif text-lg font-bold text-ink">
            Quick actions
          </h3>
          <div className="mt-4 flex flex-wrap gap-2">
            <button onClick={() => setTab("Bookings")} className="rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white">
              Add walk-in booking
            </button>
            <button onClick={() => setTab("Services")} className="rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-ink">
              Edit services &amp; prices
            </button>
            <button onClick={() => setTab("Staff")} className="rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-ink">
              Manage staff
            </button>
            <button onClick={() => setTab("Shop")} className="rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-ink">
              Add product
            </button>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-cream-alt p-5">
          <h3 className="font-serif text-lg font-bold text-ink">
            Setup summary
          </h3>
          <ul className="mt-3 space-y-1.5 text-sm text-ink-soft">
            <li>{data.services.length} services configured</li>
            <li>{data.staff.length} staff profiles configured</li>
            <li>{data.products.length} shop products listed</li>
            <li>{data.cafe.items.length} TSS Café menu items</li>
            <li>{data.orders.length} shop orders</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, onClick }: { label: string; value: number; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-2xl border border-border bg-white p-5 text-left transition hover:border-brand"
    >
      <p className="text-xs font-semibold text-ink-soft uppercase tracking-wider">{label}</p>
      <p className="mt-2 font-serif text-3xl font-bold text-ink">{value}</p>
    </button>
  );
}

function Badge({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span
      className={`rounded-full border px-3 py-1 ${
        ok
          ? "border-brand/30 bg-cream-alt text-brand"
          : "border-border bg-cream text-ink-soft"
      }`}
    >
      {label}
    </span>
  );
}

function BookingsTab({
  data,
  refresh,
  showToast,
}: {
  data: OverviewPayload;
  refresh: () => Promise<void>;
  showToast: (m: string) => void;
}) {
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [staffId, setStaffId] = useState(data.staff[0]?.id || "");
  const [serviceId, setServiceId] = useState(data.services[0]?.id || "");
  const [date, setDate] = useState(toLagosDateString());
  const [time, setTime] = useState("10:00");

  async function addWalkIn(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        whatsapp,
        staff_id: staffId,
        service_ids: serviceId ? [serviceId] : [],
        date,
        time,
        source: "walk_in",
      }),
    });
    if (res.ok) {
      setName("");
      setWhatsapp("");
      showToast("Walk-in booking added");
      await refresh();
    }
  }

  async function setStatus(id: string, status: string) {
    await fetch("/api/admin/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    showToast("Booking updated");
    await refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-xl font-bold text-ink">
          Bookings ({data.bookings.length})
        </h2>
        <a
          href="/api/admin/bookings?format=csv"
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-ink hover:border-brand"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </a>
      </div>

      {data.staff.length > 0 && (
        <form onSubmit={addWalkIn} className="grid gap-3 rounded-2xl border border-border bg-cream-alt p-5 sm:grid-cols-3 lg:grid-cols-6">
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Client name" className="rounded-xl border border-border bg-white px-3 py-2 text-xs" />
          <input required value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="WhatsApp" className="rounded-xl border border-border bg-white px-3 py-2 text-xs" />
          <select value={serviceId} onChange={(e) => setServiceId(e.target.value)} className="rounded-xl border border-border bg-white px-3 py-2 text-xs">
            {data.services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <select value={staffId} onChange={(e) => setStaffId(e.target.value)} className="rounded-xl border border-border bg-white px-3 py-2 text-xs">
            {data.staff.map((st) => <option key={st.id} value={st.id}>{st.name}</option>)}
          </select>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="rounded-xl border border-border bg-white px-3 py-2 text-xs" />
          <div className="flex gap-2">
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="w-full rounded-xl border border-border bg-white px-2 py-2 text-xs" />
            <button type="submit" className="shrink-0 rounded-xl bg-brand px-3 py-2 text-xs font-semibold text-white">Add</button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        {data.bookings.length === 0 ? (
          <p className="rounded-2xl border border-border bg-white p-6 text-sm text-ink-soft">No bookings yet.</p>
        ) : (
          data.bookings.map((b) => (
            <div key={b.id} className="rounded-2xl border border-border bg-white p-4 text-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-ink">
                    {b.customer?.name} · <span className="text-brand">{b.reference}</span>
                  </p>
                  <p className="mt-0.5 text-xs text-ink-soft">
                    {formatLagosDate(b.start_at)} at {formatLagosTime(b.start_at)} ·{" "}
                    {b.staff?.name || "Unassigned"} ·{" "}
                    {(b.services || []).map((s) => s.name_snapshot).join(", ")}
                  </p>
                  {b.customer?.whatsapp && (
                    <a
                      href={`https://wa.me/${b.customer.whatsapp.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block text-xs font-semibold text-brand underline underline-offset-4"
                    >
                      WhatsApp: {b.customer.whatsapp}
                    </a>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-cream-alt px-2.5 py-1 text-xs font-semibold capitalize text-brand">
                    {b.status.replace(/_/g, " ")}
                  </span>
                  <select
                    value={b.status}
                    onChange={(e) => setStatus(b.id, e.target.value)}
                    className="rounded-lg border border-border bg-cream px-2 py-1 text-xs"
                  >
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="no_show">No-show</option>
                  </select>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function ServicesTab({
  data,
  refresh,
  showToast,
}: {
  data: OverviewPayload;
  refresh: () => Promise<void>;
  showToast: (m: string) => void;
}) {
  const [editing, setEditing] = useState<Partial<ServiceRecord> | null>(null);
  const [priceNaira, setPriceNaira] = useState("");

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!editing?.name) return;
    const priceKobo =
      priceNaira.trim() === "" ? null : Math.round(Number(priceNaira) * 100);
    await fetch("/api/admin/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...editing,
        price_kobo: priceKobo,
        duration_minutes: Number(editing.duration_minutes) || 60,
      }),
    });
    setEditing(null);
    setPriceNaira("");
    showToast("Service saved");
    await refresh();
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this service?")) return;
    await fetch(`/api/admin/services?id=${id}`, { method: "DELETE" });
    showToast("Service deleted");
    await refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-xl font-bold text-ink">Services</h2>
        <button
          type="button"
          onClick={() => {
            setEditing({ name: "", category: "Braids", duration_minutes: 60, active: true });
            setPriceNaira("");
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white"
        >
          <Plus className="h-3.5 w-3.5" />
          Add service
        </button>
      </div>

      {editing && (
        <form onSubmit={save} className="grid gap-3 rounded-2xl border border-border bg-cream-alt p-5 sm:grid-cols-2">
          <input required value={editing.name || ""} onChange={(e) => setEditing({ ...editing, name: e.target.value })} placeholder="Service name" className="rounded-xl border border-border bg-white px-3 py-2.5 text-sm" />
          <input value={editing.category || ""} onChange={(e) => setEditing({ ...editing, category: e.target.value })} placeholder="Category" className="rounded-xl border border-border bg-white px-3 py-2.5 text-sm" />
          <input type="number" min={15} value={editing.duration_minutes || 60} onChange={(e) => setEditing({ ...editing, duration_minutes: Number(e.target.value) })} placeholder="Duration (mins)" className="rounded-xl border border-border bg-white px-3 py-2.5 text-sm" />
          <input type="number" min={0} value={priceNaira} onChange={(e) => setPriceNaira(e.target.value)} placeholder="Price in Naira (leave blank if in-salon)" className="rounded-xl border border-border bg-white px-3 py-2.5 text-sm" />
          <textarea value={editing.description || ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} placeholder="Short description" className="rounded-xl border border-border bg-white px-3 py-2.5 text-sm sm:col-span-2" />
          <div className="flex gap-2 sm:col-span-2">
            <button type="submit" className="rounded-full bg-brand px-5 py-2 text-xs font-semibold text-white">Save service</button>
            <button type="button" onClick={() => setEditing(null)} className="rounded-full border border-border bg-white px-5 py-2 text-xs font-semibold">Cancel</button>
          </div>
        </form>
      )}

      <div className="space-y-2.5">
        {data.services.map((s) => (
          <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-white p-4">
            <div>
              <p className="font-semibold text-ink">{s.name} <span className="text-xs font-normal text-ink-soft">({s.duration_minutes} min)</span></p>
              <p className="text-xs text-ink-soft">{s.category} · {formatNaira(s.price_kobo)}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditing(s);
                  setPriceNaira(s.price_kobo !== null ? String(Math.round(s.price_kobo / 100)) : "");
                }}
                className="rounded-full border border-border px-3 py-1 text-xs font-semibold hover:border-brand"
              >
                Edit
              </button>
              <button type="button" onClick={() => remove(s.id)} className="text-ink-soft hover:text-brand">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function StaffTab({
  data,
  refresh,
  showToast,
}: {
  data: OverviewPayload;
  refresh: () => Promise<void>;
  showToast: (m: string) => void;
}) {
  const [name, setName] = useState("");
  const [role, setRole] = useState("Stylist");
  const [selectedServices, setSelectedServices] = useState<string[]>(
    data.services.map((s) => s.id)
  );
  const [blockDate, setBlockDate] = useState(toLagosDateString());
  const [blockReason, setBlockReason] = useState("");
  const [blockStaffId, setBlockStaffId] = useState("");

  async function addStaff(e: FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "save_staff",
        name,
        role,
        service_ids: selectedServices,
        active: true,
      }),
    });
    setName("");
    showToast("Staff added");
    await refresh();
  }

  async function addBlock(e: FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_exception",
        staff_id: blockStaffId || null,
        date: blockDate,
        type: "closed",
        reason: blockReason || "Blocked / Day off",
      }),
    });
    setBlockReason("");
    showToast("Date blocked");
    await refresh();
  }

  return (
    <div className="space-y-6">
      <h2 className="font-serif text-xl font-bold text-ink">Staff &amp; days off</h2>
      <form onSubmit={addStaff} className="space-y-3 rounded-2xl border border-border bg-cream-alt p-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Staff name" className="rounded-xl border border-border bg-white px-3 py-2.5 text-sm" />
          <input value={role} onChange={(e) => setRole(e.target.value)} placeholder="Role (e.g. Braider, Stylist)" className="rounded-xl border border-border bg-white px-3 py-2.5 text-sm" />
        </div>
        <div className="flex flex-wrap gap-2">
          {data.services.map((s) => {
            const on = selectedServices.includes(s.id);
            return (
              <button
                key={s.id}
                type="button"
                onClick={() =>
                  setSelectedServices((prev) =>
                    prev.includes(s.id) ? prev.filter((x) => x !== s.id) : [...prev, s.id]
                  )
                }
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                  on ? "border-brand bg-brand text-white" : "border-border bg-white text-ink-soft"
                }`}
              >
                {s.name}
              </button>
            );
          })}
        </div>
        <button type="submit" className="rounded-full bg-brand px-5 py-2 text-xs font-semibold text-white">Add staff member</button>
      </form>

      <div className="space-y-2">
        {data.staff.map((st) => (
          <div key={st.id} className="flex items-center justify-between rounded-2xl border border-border bg-white p-4">
            <div>
              <p className="font-semibold text-ink">{st.name} · <span className="text-xs font-normal text-ink-soft">{st.role}</span></p>
              <p className="text-xs text-ink-soft">{st.service_ids.length} services assigned</p>
            </div>
            <button
              type="button"
              onClick={async () => {
                await fetch(`/api/admin/staff?id=${st.id}`, { method: "DELETE" });
                showToast("Staff removed");
                await refresh();
              }}
              className="text-ink-soft hover:text-brand"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      <form onSubmit={addBlock} className="grid gap-3 rounded-2xl border border-border bg-white p-5 sm:grid-cols-4">
        <select value={blockStaffId} onChange={(e) => setBlockStaffId(e.target.value)} className="rounded-xl border border-border bg-cream px-3 py-2 text-xs">
          <option value="">Whole salon</option>
          {data.staff.map((st) => <option key={st.id} value={st.id}>{st.name}</option>)}
        </select>
        <input type="date" value={blockDate} onChange={(e) => setBlockDate(e.target.value)} className="rounded-xl border border-border bg-cream px-3 py-2 text-xs" />
        <input value={blockReason} onChange={(e) => setBlockReason(e.target.value)} placeholder="Reason (holiday, KindlyBook block...)" className="rounded-xl border border-border bg-cream px-3 py-2 text-xs" />
        <button type="submit" className="rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white">Block date</button>
      </form>
    </div>
  );
}

function ShopTab({
  data,
  refresh,
  showToast,
}: {
  data: OverviewPayload;
  refresh: () => Promise<void>;
  showToast: (m: string) => void;
}) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Kinky Braiding Hair");
  const [priceNaira, setPriceNaira] = useState("");
  const [stock, setStock] = useState("");
  const [description, setDescription] = useState("");

  async function addProduct(e: FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        category,
        description,
        price_kobo: Math.round((Number(priceNaira) || 0) * 100),
        stock: stock === "" ? null : Number(stock),
        active: true,
      }),
    });
    setName("");
    setPriceNaira("");
    setStock("");
    setDescription("");
    showToast("Product saved");
    await refresh();
  }

  return (
    <div className="space-y-6">
      <h2 className="font-serif text-xl font-bold text-ink">Products</h2>
      <form onSubmit={addProduct} className="grid gap-3 rounded-2xl border border-border bg-cream-alt p-5 sm:grid-cols-2">
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Product name" className="rounded-xl border border-border bg-white px-3 py-2.5 text-sm" />
        <input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category" className="rounded-xl border border-border bg-white px-3 py-2.5 text-sm" />
        <input required type="number" min={0} value={priceNaira} onChange={(e) => setPriceNaira(e.target.value)} placeholder="Price (₦)" className="rounded-xl border border-border bg-white px-3 py-2.5 text-sm" />
        <input type="number" min={0} value={stock} onChange={(e) => setStock(e.target.value)} placeholder="Stock (blank = untracked)" className="rounded-xl border border-border bg-white px-3 py-2.5 text-sm" />
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" className="rounded-xl border border-border bg-white px-3 py-2.5 text-sm sm:col-span-2" />
        <button type="submit" className="w-fit rounded-full bg-brand px-5 py-2 text-xs font-semibold text-white">Add product</button>
      </form>

      <div className="space-y-2">
        {data.products.map((p) => (
          <div key={p.id} className="flex items-center justify-between rounded-2xl border border-border bg-white p-4">
            <div>
              <p className="font-semibold text-ink">{p.name}</p>
              <p className="text-xs text-ink-soft">
                {p.category} · {formatNaira(p.price_kobo)} · Stock: {p.stock === null ? "Untracked" : p.stock}
              </p>
            </div>
            <button
              type="button"
              onClick={async () => {
                await fetch(`/api/admin/products?id=${p.id}`, { method: "DELETE" });
                showToast("Product deleted");
                await refresh();
              }}
              className="text-ink-soft hover:text-brand"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function OrdersTab({
  data,
  refresh,
  showToast,
}: {
  data: OverviewPayload;
  refresh: () => Promise<void>;
  showToast: (m: string) => void;
}) {
  return (
    <div className="space-y-3">
      <h2 className="font-serif text-xl font-bold text-ink">
        Orders ({data.orders.length})
      </h2>
      {data.orders.length === 0 ? (
        <p className="rounded-2xl border border-border bg-white p-6 text-sm text-ink-soft">No orders yet.</p>
      ) : (
        data.orders.map((o) => (
          <div key={o.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-white p-4 text-sm">
            <div>
              <p className="font-semibold text-ink">{o.reference} · {o.customer?.name}</p>
              <p className="text-xs text-ink-soft">
                {formatNaira(o.total_kobo)} · {o.fulfilment} · {(o.items || []).map((i) => `${i.name_snapshot} ×${i.quantity}`).join(", ")}
              </p>
            </div>
            <select
              value={o.status}
              onChange={async (e) => {
                await fetch("/api/admin/orders", {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ id: o.id, status: e.target.value }),
                });
                showToast("Order updated");
                await refresh();
              }}
              className="rounded-lg border border-border bg-cream px-2 py-1 text-xs"
            >
              <option value="pending_payment">Pending payment</option>
              <option value="paid">Paid</option>
              <option value="fulfilled">Fulfilled</option>
              <option value="cancelled">Cancelled</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>
        ))
      )}
    </div>
  );
}

function CafeTab({
  data,
  refresh,
  showToast,
}: {
  data: OverviewPayload;
  refresh: () => Promise<void>;
  showToast: (m: string) => void;
}) {
  const [catName, setCatName] = useState("");
  const [itemName, setItemName] = useState("");
  const [itemCatId, setItemCatId] = useState(data.cafe.categories[0]?.id || "");
  const [itemPrice, setItemPrice] = useState("");

  async function addCat(e: FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/cafe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "category", name: catName }),
    });
    setCatName("");
    showToast("Category added");
    await refresh();
  }

  async function addItem(e: FormEvent) {
    e.preventDefault();
    if (!itemCatId) return;
    await fetch("/api/admin/cafe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "item",
        category_id: itemCatId,
        name: itemName,
        price_kobo: itemPrice === "" ? null : Math.round(Number(itemPrice) * 100),
      }),
    });
    setItemName("");
    setItemPrice("");
    showToast("Menu item added");
    await refresh();
  }

  return (
    <div className="space-y-6">
      <h2 className="font-serif text-xl font-bold text-ink">TSS Café Menu</h2>
      <form onSubmit={addCat} className="flex gap-2">
        <input required value={catName} onChange={(e) => setCatName(e.target.value)} placeholder="New category (e.g. Drinks)" className="flex-1 rounded-xl border border-border bg-white px-3 py-2 text-sm" />
        <button type="submit" className="rounded-full bg-brand px-5 py-2 text-xs font-semibold text-white">Add category</button>
      </form>
      {data.cafe.categories.length > 0 && (
        <form onSubmit={addItem} className="grid gap-2 sm:grid-cols-4">
          <select value={itemCatId} onChange={(e) => setItemCatId(e.target.value)} className="rounded-xl border border-border bg-white px-3 py-2 text-sm">
            {data.cafe.categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input required value={itemName} onChange={(e) => setItemName(e.target.value)} placeholder="Item name" className="rounded-xl border border-border bg-white px-3 py-2 text-sm" />
          <input type="number" min={0} value={itemPrice} onChange={(e) => setItemPrice(e.target.value)} placeholder="Price (₦, optional)" className="rounded-xl border border-border bg-white px-3 py-2 text-sm" />
          <button type="submit" className="rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white">Add item</button>
        </form>
      )}
      <div className="space-y-2">
        {data.cafe.items.map((i) => (
          <div key={i.id} className="flex items-center justify-between rounded-xl border border-border bg-white p-3.5 text-sm">
            <span>{i.name} · <span className="text-xs text-ink-soft">{formatNaira(i.price_kobo)}</span></span>
            <button type="button" onClick={async () => { await fetch(`/api/admin/cafe?itemId=${i.id}`, { method: "DELETE" }); showToast("Item removed"); await refresh(); }} className="text-ink-soft hover:text-brand">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function NewsletterTab({
  data,
  refresh,
  showToast,
}: {
  data: OverviewPayload;
  refresh: () => Promise<void>;
  showToast: (m: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-xl font-bold text-ink">
          Subscribers ({data.subscribers.length})
        </h2>
        <a
          href="/api/admin/newsletter?format=csv"
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </a>
      </div>
      <div className="space-y-2">
        {data.subscribers.length === 0 ? (
          <p className="rounded-2xl border border-border bg-white p-6 text-sm text-ink-soft">No subscribers yet.</p>
        ) : (
          data.subscribers.map((s) => (
            <div key={s.id} className="flex items-center justify-between rounded-xl border border-border bg-white px-4 py-3 text-sm">
              <span>{s.email}</span>
              <button
                type="button"
                onClick={async () => {
                  await fetch(`/api/admin/newsletter?id=${s.id}`, { method: "DELETE" });
                  showToast("Removed");
                  await refresh();
                }}
                className="text-ink-soft hover:text-brand"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function MessagesTab({
  data,
  refresh,
  showToast,
}: {
  data: OverviewPayload;
  refresh: () => Promise<void>;
  showToast: (m: string) => void;
}) {
  return (
    <div className="space-y-3">
      <h2 className="font-serif text-xl font-bold text-ink">
        Contact Messages ({data.messages.length})
      </h2>
      {data.messages.length === 0 ? (
        <p className="rounded-2xl border border-border bg-white p-6 text-sm text-ink-soft">No messages yet.</p>
      ) : (
        data.messages.map((m) => (
          <div key={m.id} className="rounded-2xl border border-border bg-white p-4 text-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-ink">{m.name} · <span className="text-xs text-brand">{m.topic}</span></p>
                <p className="text-xs text-ink-soft">{m.contact}</p>
                <p className="mt-2 text-ink">{m.message}</p>
              </div>
              {!m.read && (
                <button
                  type="button"
                  onClick={async () => {
                    await fetch("/api/admin/messages", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ id: m.id, read: true }),
                    });
                    showToast("Marked read");
                    await refresh();
                  }}
                  className="shrink-0 rounded-full border border-border px-3 py-1 text-xs font-semibold"
                >
                  Mark read
                </button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

function SettingsTab({
  data,
  refresh,
  showToast,
}: {
  data: OverviewPayload;
  refresh: () => Promise<void>;
  showToast: (m: string) => void;
}) {
  const [form, setForm] = useState<SiteSettings>(data.settings);

  async function save(e: FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    showToast("Settings saved");
    await refresh();
  }

  return (
    <form onSubmit={save} className="space-y-4 rounded-2xl border border-border bg-white p-6">
      <h2 className="font-serif text-xl font-bold text-ink">Site settings</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-xs font-semibold">
          Business name
          <input value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} className="mt-1 w-full rounded-xl border border-border bg-cream px-3 py-2 text-sm font-normal" />
        </label>
        <label className="block text-xs font-semibold">
          Address
          <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="mt-1 w-full rounded-xl border border-border bg-cream px-3 py-2 text-sm font-normal" />
        </label>
        <label className="block text-xs font-semibold">
          Walk-in hours
          <input value={form.walkInHours} onChange={(e) => setForm({ ...form, walkInHours: e.target.value })} className="mt-1 w-full rounded-xl border border-border bg-cream px-3 py-2 text-sm font-normal" />
        </label>
        <label className="block text-xs font-semibold">
          TSS Café hours
          <input value={form.cafeHours} onChange={(e) => setForm({ ...form, cafeHours: e.target.value })} className="mt-1 w-full rounded-xl border border-border bg-cream px-3 py-2 text-sm font-normal" />
        </label>
        <label className="block text-xs font-semibold">
          Deposit percent (%)
          <input type="number" min={0} max={100} value={form.depositPercent} onChange={(e) => setForm({ ...form, depositPercent: Number(e.target.value) })} className="mt-1 w-full rounded-xl border border-border bg-cream px-3 py-2 text-sm font-normal" />
        </label>
        <label className="block text-xs font-semibold">
          Processing fee (%) — paid by client
          <input type="number" min={0} max={25} step="0.1" value={form.processingFeePercent ?? 0} onChange={(e) => setForm({ ...form, processingFeePercent: Number(e.target.value) })} className="mt-1 w-full rounded-xl border border-border bg-cream px-3 py-2 text-sm font-normal" />
        </label>
        <label className="block text-xs font-semibold">
          Processing fee flat (₦) — paid by client
          <input type="number" min={0} value={Math.round((form.processingFeeFlatKobo ?? 0) / 100)} onChange={(e) => setForm({ ...form, processingFeeFlatKobo: Number(e.target.value) * 100 })} className="mt-1 w-full rounded-xl border border-border bg-cream px-3 py-2 text-sm font-normal" />
        </label>
        <label className="block text-xs font-semibold">
          Cancel window (hours)
          <input type="number" min={0} value={form.cancelWindowHours} onChange={(e) => setForm({ ...form, cancelWindowHours: Number(e.target.value) })} className="mt-1 w-full rounded-xl border border-border bg-cream px-3 py-2 text-sm font-normal" />
        </label>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={form.open24Hours} onChange={(e) => setForm({ ...form, open24Hours: e.target.checked })} className="accent-brand" />
          Open 24 hours mode
        </label>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={form.payAtSalonEnabled} onChange={(e) => setForm({ ...form, payAtSalonEnabled: e.target.checked })} className="accent-brand" />
          Allow pay at salon
        </label>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="checkbox" checked={form.deliveryEnabled} onChange={(e) => setForm({ ...form, deliveryEnabled: e.target.checked })} className="accent-brand" />
          Enable shop delivery
        </label>
        <label className="block text-xs font-semibold">
          Delivery fee (₦)
          <input type="number" min={0} value={Math.round(form.deliveryFeeKobo / 100)} onChange={(e) => setForm({ ...form, deliveryFeeKobo: Number(e.target.value) * 100 })} className="mt-1 w-full rounded-xl border border-border bg-cream px-3 py-2 text-sm font-normal" />
        </label>
      </div>
      <label className="block text-xs font-semibold">
        Cancellation policy text
        <textarea rows={2} value={form.cancellationPolicyText} onChange={(e) => setForm({ ...form, cancellationPolicyText: e.target.value })} className="mt-1 w-full rounded-xl border border-border bg-cream px-3 py-2 text-sm font-normal" />
      </label>
      <button type="submit" className="rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white">
        Save settings
      </button>
    </form>
  );
}

function DiscountsTab({
  data,
  refresh,
  showToast,
}: {
  data: OverviewPayload;
  refresh: () => Promise<void>;
  showToast: (m: string) => void;
}) {
  const [code, setCode] = useState("");
  const [type, setType] = useState<"percent" | "fixed">("percent");
  const [value, setValue] = useState("");
  const [maxUses, setMaxUses] = useState("");

  async function createCode(e: FormEvent) {
    e.preventDefault();
    const numericVal =
      type === "fixed" ? Math.round(Number(value) * 100) : Math.round(Number(value));
    await fetch("/api/admin/discounts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: code.trim().toUpperCase(),
        type,
        value: numericVal,
        max_uses: maxUses.trim() === "" ? null : Number(maxUses),
        active: true,
      }),
    });
    setCode("");
    setValue("");
    setMaxUses("");
    showToast("Discount code saved");
    await refresh();
  }

  return (
    <div className="space-y-6">
      <h2 className="font-serif text-xl font-bold text-ink">Discount codes</h2>
      <form onSubmit={createCode} className="grid gap-3 rounded-2xl border border-border bg-cream-alt p-5 sm:grid-cols-4">
        <input required value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Code (e.g. HOLIDAY10)" className="rounded-xl border border-border bg-white px-3 py-2 text-sm uppercase" />
        <select value={type} onChange={(e) => setType(e.target.value as "percent" | "fixed")} className="rounded-xl border border-border bg-white px-3 py-2 text-sm">
          <option value="percent">Percent off (%)</option>
          <option value="fixed">Fixed amount off (₦)</option>
        </select>
        <input required type="number" min={1} value={value} onChange={(e) => setValue(e.target.value)} placeholder={type === "percent" ? "e.g. 10" : "e.g. 5000"} className="rounded-xl border border-border bg-white px-3 py-2 text-sm" />
        <div className="flex gap-2">
          <input type="number" min={1} value={maxUses} onChange={(e) => setMaxUses(e.target.value)} placeholder="Max uses" className="w-full rounded-xl border border-border bg-white px-3 py-2 text-sm" />
          <button type="submit" className="shrink-0 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white">Add</button>
        </div>
      </form>

      <div className="space-y-2">
        {(data.discountCodes || []).length === 0 ? (
          <p className="rounded-2xl border border-border bg-white p-6 text-sm text-ink-soft">No discount codes yet.</p>
        ) : (
          (data.discountCodes || []).map((d) => (
            <div key={d.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-white p-4 text-sm">
              <div>
                <p className="font-bold text-ink">{d.code}</p>
                <p className="text-xs text-ink-soft">
                  {d.type === "percent" ? `${d.value}% off` : `${formatNaira(d.value)} off`} · Used {d.uses}
                  {d.max_uses ? ` / ${d.max_uses}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await fetch(`/api/admin/discounts?id=${d.id}`, { method: "DELETE" });
                  showToast("Code deleted");
                  await refresh();
                }}
                className="text-ink-soft hover:text-brand"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
