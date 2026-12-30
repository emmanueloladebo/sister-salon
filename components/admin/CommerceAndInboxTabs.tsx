"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Download, ImagePlus, MessageCircle, Plus, Search, Trash2, X } from "lucide-react";
import { formatLagosDate, formatNaira } from "@/lib/format";
import type { OrderRecord, OrderStatus, ProductRecord, SiteSettings } from "@/lib/types";
import { statusBadgeClass, type TabProps } from "./types";
import {
  AdminEmptyState,
  AdminImageUpload,
  AdminPageHeader,
  AdminSearchInput,
  AdminStatusBadge,
  primaryBtnClass,
} from "./ui";

export function ShopTab({ data, refresh, showToast }: TabProps) {
  const [editing, setEditing] = useState<Partial<ProductRecord> | null>(null);
  const [priceNaira, setPriceNaira] = useState("");
  const [stockStr, setStockStr] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of data.products) {
      counts.set(p.category, (counts.get(p.category) || 0) + 1);
    }
    return [
      { name: "All", count: data.products.length },
      ...Array.from(counts.entries()).map(([name, count]) => ({ name, count })),
    ];
  }, [data.products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.products.filter((p) => {
      if (catFilter !== "All" && p.category !== catFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });
  }, [data.products, search, catFilter]);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!editing?.name) return;
    await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editing.id,
        name: editing.name,
        category: editing.category || "Extensions",
        description: editing.description || "",
        price_kobo: Math.round((Number(priceNaira) || 0) * 100),
        stock: stockStr.trim() === "" ? null : Number(stockStr),
        image_urls: imageUrl.trim() ? [imageUrl.trim()] : [],
        active: editing.active !== false,
      }),
    });
    setEditing(null);
    setPriceNaira("");
    setStockStr("");
    setImageUrl("");
    showToast("Product saved");
    await refresh();
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Shop Products"
        count={filtered.length}
        subtitle="Manage extensions, kinky braiding hair, wigs, and care products."
        actions={
          <button
            type="button"
            onClick={() => {
              setEditing({
                name: "",
                category: "Kinky Braiding Hair",
                active: true,
              });
              setPriceNaira("");
              setStockStr("");
              setImageUrl("");
            }}
            className={primaryBtnClass}
          >
            <Plus className="h-3.5 w-3.5" />
            Add product
          </button>
        }
      />

      {editing && (
        <form
          onSubmit={save}
          className="space-y-3 rounded-2xl border border-border bg-cream-alt p-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg font-bold text-ink">
              {editing.id ? "Edit product" : "New product"}
            </h3>
            <button type="button" onClick={() => setEditing(null)}>
              <X className="h-4 w-4 text-ink-soft" />
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              required
              value={editing.name || ""}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              placeholder="Product name *"
              className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm"
            />
            <input
              value={editing.category || ""}
              onChange={(e) =>
                setEditing({ ...editing, category: e.target.value })
              }
              placeholder="Category"
              className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm"
            />
            <input
              required
              type="number"
              min={0}
              value={priceNaira}
              onChange={(e) => setPriceNaira(e.target.value)}
              placeholder="Price (₦) *"
              className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm"
            />
            <input
              type="number"
              min={0}
              value={stockStr}
              onChange={(e) => setStockStr(e.target.value)}
              placeholder="Stock qty (blank = untracked)"
              className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm"
            />
            <div className="sm:col-span-2">
              <AdminImageUpload
                label="Product photo"
                folder="products"
                value={imageUrl}
                onChange={setImageUrl}
                onError={showToast}
              />
            </div>
            <textarea
              rows={2}
              value={editing.description || ""}
              onChange={(e) =>
                setEditing({ ...editing, description: e.target.value })
              }
              placeholder="Description"
              className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm sm:col-span-2"
            />
          </div>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={editing.active !== false}
              onChange={(e) =>
                setEditing({ ...editing, active: e.target.checked })
              }
              className="accent-brand"
            />
            Active (visible on /shop)
          </label>
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-full bg-brand px-5 py-2 text-xs font-semibold text-white"
            >
              Save product
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full border border-border bg-white px-5 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Search + Category Pills */}
      <div className="space-y-3">
        <AdminSearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search products by name, category, or description..."
        />
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => {
            const active = catFilter === c.name;
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => setCatFilter(c.name)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "border-brand bg-brand text-white"
                    : "border-border bg-white text-ink hover:border-brand"
                }`}
              >
                {c.name} ({c.count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Photo-Forward Product Cards */}
      {filtered.length === 0 ? (
        <AdminEmptyState message="No products match your filters." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p) => {
            const lowStock = p.stock !== null && p.stock <= 5;
            const img = p.image_urls?.[0];
            return (
              <div
                key={p.id}
                className={`flex flex-col overflow-hidden rounded-2xl border bg-white transition-colors ${
                  p.active
                    ? "border-border hover:border-brand/50"
                    : "border-border opacity-80"
                }`}
              >
                {/* Image */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream-alt">
                  {img ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={img}
                      alt={p.name}
                      className="h-full w-full object-cover object-center"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-ink-soft">
                      <ImagePlus className="h-6 w-6" />
                      <span className="text-[11px] font-medium">No photo</span>
                    </div>
                  )}
                  <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand">
                      {p.category}
                    </span>
                  </div>
                  <div className="absolute right-3 top-3">
                    <AdminStatusBadge
                      status={p.active ? "confirmed" : "cancelled"}
                      label={p.active ? "Active" : "Hidden"}
                    />
                  </div>
                </div>

                {/* Details */}
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div className="space-y-1.5">
                    <h3 className="font-serif text-lg font-bold leading-snug text-ink">
                      {p.name}
                    </h3>
                    {p.description && (
                      <p className="line-clamp-2 text-xs text-ink-soft">
                        {p.description}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                      <span className="font-serif text-xl font-bold text-ink">
                        {formatNaira(p.price_kobo)}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          p.stock === 0
                            ? "border-brand/30 bg-cream-alt text-brand"
                            : lowStock
                            ? "border-border bg-cream text-brand"
                            : "border-border bg-cream text-ink-soft"
                        }`}
                      >
                        {p.stock === null
                          ? "Untracked"
                          : p.stock === 0
                          ? "Out of stock"
                          : `${p.stock} in stock`}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(p);
                        setPriceNaira(String(Math.round(p.price_kobo / 100)));
                        setStockStr(p.stock === null ? "" : String(p.stock));
                        setImageUrl(p.image_urls[0] || "");
                      }}
                      className="rounded-full bg-brand px-4 py-1.5 text-xs font-semibold text-white hover:bg-brand-hover"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm("Delete this product?")) return;
                        await fetch(`/api/admin/products?id=${p.id}`, {
                          method: "DELETE",
                        });
                        showToast("Product deleted");
                        await refresh();
                      }}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-soft hover:bg-cream-alt hover:text-brand"
                      aria-label="Delete product"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function OrdersTab({ data, refresh, showToast }: TabProps) {
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<OrderRecord | null>(null);

  const filtered = useMemo(
    () =>
      data.orders.filter(
        (o) => statusFilter === "all" || o.status === statusFilter
      ),
    [data.orders, statusFilter]
  );

  async function updateStatus(id: string, status: OrderStatus) {
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      const body = (await res.json()) as { order: OrderRecord };
      setSelected(body.order);
      showToast("Order updated");
      await refresh();
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-ink">
            Orders ({filtered.length})
          </h2>
          <p className="text-xs text-ink-soft">
            Click an order to inspect items, fulfilment, and payment status.
          </p>
        </div>
      </div>

      {/* One-Tap Order Status Pills */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: "all", label: "All" },
            { id: "paid", label: "Paid" },
            { id: "pending_payment", label: "Pending payment" },
            { id: "fulfilled", label: "Fulfilled" },
            { id: "refunded", label: "Refunded" },
            { id: "cancelled", label: "Cancelled" },
          ] as const
        ).map((pill) => {
          const count =
            pill.id === "all"
              ? data.orders.length
              : data.orders.filter((o) => o.status === pill.id).length;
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
              {pill.label} ({count})
            </button>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-white">
        {filtered.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink-soft">
            No orders yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-border bg-cream-alt text-[11px] font-semibold tracking-wider text-ink-soft uppercase">
                <tr>
                  <th className="px-4 py-3">Order / Customer</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Fulfilment</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((o) => (
                  <tr
                    key={o.id}
                    onClick={() => setSelected(o)}
                    className="cursor-pointer transition hover:bg-cream/60"
                  >
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ink">
                        {o.customer?.name || "Customer"}
                      </p>
                      <p className="text-xs text-brand">{o.reference}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-soft">
                      {formatLagosDate(o.created_at)}
                    </td>
                    <td className="px-4 py-3 text-xs capitalize text-ink">
                      {o.fulfilment}
                    </td>
                    <td className="px-4 py-3 text-xs font-bold text-ink">
                      {formatNaira(o.total_kobo)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${statusBadgeClass(
                          o.status
                        )}`}
                      >
                        {o.status.replace(/_/g, " ")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-ink/40 backdrop-blur-[1px]"
          onClick={() => setSelected(null)}
        >
          <div
            className="flex h-full w-full max-w-md flex-col overflow-y-auto bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-border pb-4">
              <div>
                <p className="text-xs font-semibold text-brand uppercase">
                  {selected.reference}
                </p>
                <h3 className="mt-1 font-serif text-2xl font-bold text-ink">
                  {selected.customer?.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-full border border-border p-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 py-5 text-sm">
              {selected.customer?.whatsapp && (
                <a
                  href={`https://wa.me/${selected.customer.whatsapp.replace(
                    /\D/g,
                    ""
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand underline underline-offset-4"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  WhatsApp: {selected.customer.whatsapp}
                </a>
              )}

              <div>
                <p className="text-xs font-semibold text-ink-soft uppercase">
                  Items
                </p>
                <ul className="mt-2 divide-y divide-border rounded-xl border border-border">
                  {(selected.items || []).map((i) => (
                    <li
                      key={i.id}
                      className="flex justify-between px-3.5 py-2.5 text-xs"
                    >
                      <span>
                        {i.name_snapshot} × {i.quantity}
                      </span>
                      <span className="font-semibold">
                        {formatNaira(i.unit_price_kobo * i.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1 rounded-xl border border-border bg-cream p-4 text-xs">
                <p>
                  <strong>Fulfilment:</strong>{" "}
                  <span className="capitalize">{selected.fulfilment}</span>
                </p>
                {selected.delivery_address && (
                  <p>
                    <strong>Address:</strong> {selected.delivery_address}
                  </p>
                )}
                <p>
                  <strong>Total:</strong> {formatNaira(selected.total_kobo)} ·{" "}
                  <strong>Paid:</strong> {formatNaira(selected.amount_paid_kobo)}
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink-soft uppercase">
                  Update status
                </label>
                <select
                  value={selected.status}
                  onChange={(e) =>
                    updateStatus(selected.id, e.target.value as OrderStatus)
                  }
                  className="w-full rounded-xl border border-border bg-cream px-3 py-2.5 text-sm"
                >
                  <option value="pending_payment">Pending payment</option>
                  <option value="paid">Paid</option>
                  <option value="fulfilled">Fulfilled</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="refunded">Refunded</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function NewsletterTab({ data, refresh, showToast }: TabProps) {
  const [search, setSearch] = useState("");
  const filtered = data.subscribers.filter((s) =>
    s.email.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-ink">
            Newsletter ({data.subscribers.length})
          </h2>
          <p className="text-xs text-ink-soft">
            Export subscribers to CSV anytime for your email campaigns.
          </p>
        </div>
        <a
          href="/api/admin/newsletter?format=csv"
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold hover:border-brand"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </a>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search email..."
          className="w-full rounded-xl border border-border bg-white py-2.5 pl-10 pr-4 text-sm"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-white">
        {filtered.length === 0 ? (
          <p className="p-8 text-center text-sm text-ink-soft">
            No subscribers found.
          </p>
        ) : (
          <div className="divide-y divide-border">
            {filtered.map((s) => (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
              >
                <div>
                  <p className="font-medium text-ink">{s.email}</p>
                  <p className="text-[11px] text-ink-soft">
                    Joined {formatLagosDate(s.consent_at)} · {s.source}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/newsletter?id=${s.id}`, {
                      method: "DELETE",
                    });
                    showToast("Subscriber removed");
                    await refresh();
                  }}
                  className="p-1 text-ink-soft hover:text-brand"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function MessagesTab({ data, refresh, showToast }: TabProps) {
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const filtered = data.messages.filter((m) =>
    filter === "unread" ? !m.read : true
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-2xl font-bold text-ink">
          Messages ({filtered.length})
        </h2>
        <div className="flex gap-2">
          {(["all", "unread"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize ${
                filter === f
                  ? "bg-brand text-white"
                  : "border border-border bg-white text-ink-soft"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <p className="rounded-2xl border border-border bg-white p-8 text-center text-sm text-ink-soft">
            No messages.
          </p>
        ) : (
          filtered.map((m) => (
            <div
              key={m.id}
              className={`rounded-2xl border p-5 text-sm ${
                m.read
                  ? "border-border bg-white"
                  : "border-brand/30 bg-cream-alt/60"
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-ink">
                    {m.name}{" "}
                    <span className="ml-1 text-xs font-medium text-brand">
                      · {m.topic}
                    </span>
                  </p>
                  <p className="text-xs text-ink-soft">
                    {m.contact} · {formatLagosDate(m.created_at)}
                  </p>
                  <p className="mt-3 whitespace-pre-wrap leading-relaxed text-ink">
                    {m.message}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch("/api/admin/messages", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ id: m.id, read: !m.read }),
                    });
                    showToast(m.read ? "Marked unread" : "Marked read");
                    await refresh();
                  }}
                  className="shrink-0 rounded-full border border-border bg-white px-3.5 py-1.5 text-xs font-semibold hover:border-brand"
                >
                  {m.read ? "Mark unread" : "Mark read"}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function SettingsTab({ data, refresh, showToast }: TabProps) {
  const [form, setForm] = useState<SiteSettings>(data.settings);
  const [saving, setSaving] = useState(false);

  async function save(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const clampedPercent = Math.min(
        100,
        Math.max(50, Math.round(Number(form.depositPercent) || 50))
      );
      const payload: SiteSettings = {
        ...form,
        depositPercent: clampedPercent,
        payAtSalonEnabled: false,
        depositMode: "percent",
      };
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        showToast(err.error || "Could not save settings");
        return;
      }
      setForm(payload);
      showToast("Settings saved");
      await refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-ink">
            Site Settings
          </h2>
          <p className="text-xs text-ink-soft">
            Public copy, hours, retention payment, processing fee, and delivery
            read directly from here.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-brand px-6 py-2.5 text-xs font-semibold text-white hover:bg-brand-hover disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save settings"}
        </button>
      </div>

      {/* Business & Hours */}
      <div className="space-y-4 rounded-2xl border border-border bg-white p-6">
        <h3 className="font-serif text-lg font-bold text-ink">
          Business &amp; Hours
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-xs font-semibold">
            Business name
            <input
              value={form.businessName}
              onChange={(e) =>
                setForm({ ...form, businessName: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-border bg-cream px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="block text-xs font-semibold">
            Address
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="mt-1 w-full rounded-xl border border-border bg-cream px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="block text-xs font-semibold">
            Walk-in hours
            <input
              value={form.walkInHours}
              onChange={(e) =>
                setForm({ ...form, walkInHours: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-border bg-cream px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="block text-xs font-semibold">
            TSS Café hours
            <input
              value={form.cafeHours}
              onChange={(e) => setForm({ ...form, cafeHours: e.target.value })}
              className="mt-1 w-full rounded-xl border border-border bg-cream px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="block text-xs font-semibold sm:col-span-2">
            Homepage announcement bar (optional)
            <input
              value={form.announcementText}
              onChange={(e) =>
                setForm({ ...form, announcementText: e.target.value })
              }
              placeholder="Leave blank to hide"
              className="mt-1 w-full rounded-xl border border-border bg-cream px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="flex items-center gap-2 text-sm font-medium sm:col-span-2">
            <input
              type="checkbox"
              checked={form.open24Hours}
              onChange={(e) =>
                setForm({ ...form, open24Hours: e.target.checked })
              }
              className="accent-brand"
            />
            Open 24 hours mode
          </label>
        </div>
      </div>

      {/* Retention Payment & Fees */}
      <div className="space-y-4 rounded-2xl border border-border bg-white p-6">
        <h3 className="font-serif text-lg font-bold text-ink">
          Payments &amp; Retention Policy
        </h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block text-xs font-semibold">
            Retention payment (%) — min 50%
            <input
              type="number"
              min={50}
              max={100}
              value={Math.max(50, form.depositPercent || 50)}
              onChange={(e) =>
                setForm({ ...form, depositPercent: Number(e.target.value) })
              }
              className="mt-1 w-full rounded-xl border border-border bg-cream px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="block text-xs font-semibold">
            Processing fee (%) — client pays
            <input
              type="number"
              min={0}
              max={25}
              step="0.1"
              value={form.processingFeePercent ?? 0}
              onChange={(e) =>
                setForm({
                  ...form,
                  processingFeePercent: Number(e.target.value),
                })
              }
              className="mt-1 w-full rounded-xl border border-border bg-cream px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="block text-xs font-semibold">
            Processing fee flat (₦) — client pays
            <input
              type="number"
              min={0}
              value={Math.round((form.processingFeeFlatKobo ?? 0) / 100)}
              onChange={(e) =>
                setForm({
                  ...form,
                  processingFeeFlatKobo: Number(e.target.value) * 100,
                })
              }
              className="mt-1 w-full rounded-xl border border-border bg-cream px-3 py-2 text-sm font-normal"
            />
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block text-xs font-semibold">
            Booking window (days)
            <input
              type="number"
              min={7}
              max={90}
              value={form.bookingWindowDays}
              onChange={(e) =>
                setForm({ ...form, bookingWindowDays: Number(e.target.value) })
              }
              className="mt-1 w-full rounded-xl border border-border bg-cream px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="block text-xs font-semibold">
            Min notice (mins)
            <input
              type="number"
              min={0}
              value={form.minNoticeMinutes}
              onChange={(e) =>
                setForm({ ...form, minNoticeMinutes: Number(e.target.value) })
              }
              className="mt-1 w-full rounded-xl border border-border bg-cream px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="block text-xs font-semibold">
            Cancel window (hours)
            <input
              type="number"
              min={0}
              value={form.cancelWindowHours}
              onChange={(e) =>
                setForm({ ...form, cancelWindowHours: Number(e.target.value) })
              }
              className="mt-1 w-full rounded-xl border border-border bg-cream px-3 py-2 text-sm font-normal"
            />
          </label>
        </div>
        <label className="block text-xs font-semibold">
          Cancellation policy note
          <textarea
            rows={2}
            value={form.cancellationPolicyText}
            onChange={(e) =>
              setForm({ ...form, cancellationPolicyText: e.target.value })
            }
            className="mt-1 w-full rounded-xl border border-border bg-cream px-3 py-2 text-sm font-normal"
          />
        </label>
      </div>

      {/* Delivery */}
      <div className="space-y-4 rounded-2xl border border-border bg-white p-6">
        <h3 className="font-serif text-lg font-bold text-ink">
          Shop Delivery
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={form.deliveryEnabled}
              onChange={(e) =>
                setForm({ ...form, deliveryEnabled: e.target.checked })
              }
              className="accent-brand"
            />
            Enable delivery at checkout
          </label>
          <label className="block text-xs font-semibold">
            Flat delivery fee (₦)
            <input
              type="number"
              min={0}
              value={Math.round(form.deliveryFeeKobo / 100)}
              onChange={(e) =>
                setForm({
                  ...form,
                  deliveryFeeKobo: Number(e.target.value) * 100,
                })
              }
              className="mt-1 w-full rounded-xl border border-border bg-cream px-3 py-2 text-sm font-normal"
            />
          </label>
        </div>
      </div>
    </form>
  );
}
