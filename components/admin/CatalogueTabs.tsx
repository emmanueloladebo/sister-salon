"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Clock, Plus, Trash2, X } from "lucide-react";
import { formatDuration, formatNaira, toLagosDateString } from "@/lib/format";
import type {
  CafeItemRecord,
  ServiceDepositType,
  ServiceRecord,
  StaffRecord,
} from "@/lib/types";
import type { TabProps } from "./types";
import {
  AdminEmptyState,
  AdminFormPanel,
  AdminImageUpload,
  AdminPageHeader,
  AdminSearchInput,
  AdminStatusBadge,
  primaryBtnClass,
  secondaryBtnClass,
} from "./ui";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

export function ServicesTab({ data, refresh, showToast }: TabProps) {
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [editing, setEditing] = useState<Partial<ServiceRecord> | null>(null);
  const [priceNaira, setPriceNaira] = useState("");
  const [saving, setSaving] = useState(false);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of data.services) {
      counts.set(s.category, (counts.get(s.category) || 0) + 1);
    }
    return [
      { name: "All", count: data.services.length },
      ...Array.from(counts.entries()).map(([name, count]) => ({ name, count })),
    ];
  }, [data.services]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.services.filter((s) => {
      if (catFilter !== "All" && s.category !== catFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
      );
    });
  }, [data.services, search, catFilter]);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!editing?.name) return;
    setSaving(true);
    try {
      const priceKobo =
        priceNaira.trim() === "" ? null : Math.round(Number(priceNaira) * 100);
      const res = await fetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editing,
          price_kobo: priceKobo,
          duration_minutes: Number(editing.duration_minutes) || 60,
        }),
      });
      if (res.ok) {
        setEditing(null);
        setPriceNaira("");
        showToast("Service saved");
        await refresh();
      } else {
        showToast("Could not save service");
      }
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(s: ServiceRecord) {
    await fetch("/api/admin/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...s, active: !s.active }),
    });
    showToast(s.active ? "Service hidden" : "Service activated");
    await refresh();
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this service permanently?")) return;
    await fetch(`/api/admin/services?id=${id}`, { method: "DELETE" });
    showToast("Service deleted");
    await refresh();
  }

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="Services"
        count={filtered.length}
        subtitle="Manage prices, durations, and visibility for online booking."
        actions={
          <button
            type="button"
            onClick={() => {
              setEditing({
                name: "",
                category: "BRAIDS",
                duration_minutes: 60,
                deposit_type: "default",
                deposit_value: 0,
                buffer_minutes: null,
                active: true,
                sort_order: data.services.length + 1,
              });
              setPriceNaira("");
            }}
            className={primaryBtnClass}
          >
            <Plus className="h-3.5 w-3.5" />
            Add service
          </button>
        }
      />

      {editing && (
        <AdminFormPanel
          title={editing.id ? "Edit service" : "New service"}
          onClose={() => setEditing(null)}
          onSubmit={save}
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block text-xs font-semibold">
              Service name *
              <input
                required
                value={editing.name || ""}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                className="mt-1 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="block text-xs font-semibold">
              Category *
              <input
                required
                value={editing.category || ""}
                onChange={(e) =>
                  setEditing({ ...editing, category: e.target.value })
                }
                placeholder="e.g. BRAIDS, Sew-in, FRONTAL INSTALL"
                className="mt-1 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="block text-xs font-semibold">
              Duration (mins)
              <input
                type="number"
                min={15}
                value={editing.duration_minutes || 60}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    duration_minutes: Number(e.target.value),
                  })
                }
                className="mt-1 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="block text-xs font-semibold">
              Price (₦, blank = confirmed at salon)
              <input
                type="number"
                min={0}
                value={priceNaira}
                onChange={(e) => setPriceNaira(e.target.value)}
                className="mt-1 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm font-normal"
              />
            </label>
            <label className="block text-xs font-semibold">
              Retention override
              <select
                value={editing.deposit_type || "default"}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    deposit_type: e.target.value as ServiceDepositType,
                  })
                }
                className="mt-1 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm font-normal"
              >
                <option value="default">Use site default</option>
                <option value="percent">Custom % (min 50%)</option>
                <option value="full">Require full 100%</option>
              </select>
            </label>
            <label className="block text-xs font-semibold">
              Buffer after booking (mins)
              <input
                type="number"
                min={0}
                value={editing.buffer_minutes ?? ""}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    buffer_minutes:
                      e.target.value === "" ? null : Number(e.target.value),
                  })
                }
                placeholder="Default (10)"
                className="mt-1 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm font-normal"
              />
            </label>
          </div>
          <AdminImageUpload
            label="Service photo (optional)"
            folder="services"
            value={editing.image_url || ""}
            onChange={(url) => setEditing({ ...editing, image_url: url })}
            onError={showToast}
          />
          <label className="block text-xs font-semibold">
            Description
            <textarea
              rows={2}
              value={editing.description || ""}
              onChange={(e) =>
                setEditing({ ...editing, description: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-border bg-white px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={editing.active !== false}
              onChange={(e) =>
                setEditing({ ...editing, active: e.target.checked })
              }
              className="accent-brand"
            />
            Active (visible on booking page)
          </label>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-brand px-5 py-2 text-xs font-semibold text-white disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save service"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className={secondaryBtnClass}
            >
              Cancel
            </button>
          </div>
        </AdminFormPanel>
      )}

      {/* Search + Category Pills */}
      <div className="space-y-3">
        <AdminSearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search services by name, category, or description..."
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

      {/* Responsive Card Grid */}
      {filtered.length === 0 ? (
        <AdminEmptyState message="No services match your search or category filter." />
      ) : (
        <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((s) => (
            <div
              key={s.id}
              className={`flex flex-col justify-between rounded-2xl border p-4 transition-colors ${
                s.active
                  ? "border-border bg-white hover:border-brand/50"
                  : "border-border bg-cream-alt/60 opacity-80"
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex rounded-full bg-cream-alt px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-brand">
                    {s.category}
                  </span>
                  <AdminStatusBadge
                    status={s.active ? "confirmed" : "cancelled"}
                    label={s.active ? "Active" : "Hidden"}
                  />
                </div>

                <div className="flex items-start gap-3">
                  {s.image_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={s.image_url}
                      alt={s.name}
                      className="h-12 w-12 shrink-0 rounded-xl border border-border object-cover object-center"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <h3 className="font-serif text-base font-bold leading-snug text-ink">
                      {s.name}
                    </h3>
                    {s.description && (
                      <p className="mt-1 line-clamp-2 text-xs text-ink-soft">
                        {s.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="font-serif text-lg font-bold text-ink">
                    {s.price_kobo !== null
                      ? formatNaira(s.price_kobo)
                      : "At salon"}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-border bg-cream px-2.5 py-0.5 text-[11px] font-medium text-ink-soft">
                    <Clock className="h-3 w-3 text-brand" />
                    {formatDuration(s.duration_minutes)}
                  </span>
                  {s.deposit_type !== "default" && (
                    <span className="rounded-full border border-border bg-cream px-2.5 py-0.5 text-[10px] font-semibold text-brand">
                      {s.deposit_type === "full"
                        ? "Full pay"
                        : `${s.deposit_value}% retention`}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-border pt-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(s);
                      setPriceNaira(
                        s.price_kobo !== null
                          ? String(Math.round(s.price_kobo / 100))
                          : ""
                      );
                    }}
                    className="rounded-full bg-brand px-3.5 py-1.5 text-[11px] font-semibold text-white hover:bg-brand-hover"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleActive(s)}
                    className="rounded-full border border-border bg-cream px-3.5 py-1.5 text-[11px] font-semibold text-ink hover:border-brand"
                  >
                    {s.active ? "Hide" : "Show"}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => remove(s.id)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-soft hover:bg-cream-alt hover:text-brand"
                  aria-label="Delete service"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function StaffTab({ data, refresh, showToast }: TabProps) {
  const [editing, setEditing] = useState<Partial<StaffRecord> | null>(null);
  const [scheduleStaff, setScheduleStaff] = useState<StaffRecord | null>(null);
  const [weekDraft, setWeekDraft] = useState<
    Array<{
      weekday: number;
      enabled: boolean;
      start_time: string;
      end_time: string;
      break_start: string;
      break_end: string;
    }>
  >([]);

  const [blockDate, setBlockDate] = useState(toLagosDateString());
  const [blockReason, setBlockReason] = useState("");
  const [blockStaffId, setBlockStaffId] = useState("");

  function openSchedule(st: StaffRecord) {
    setScheduleStaff(st);
    const existing = data.schedules.filter((sc) => sc.staff_id === st.id);
    setWeekDraft(
      WEEKDAYS.map((_, wd) => {
        const found = existing.find((e) => e.weekday === wd);
        return {
          weekday: wd,
          enabled: Boolean(found) || existing.length === 0,
          start_time: found?.start_time || "08:00",
          end_time: found?.end_time || "20:00",
          break_start: found?.break_start || "",
          break_end: found?.break_end || "",
        };
      })
    );
  }

  async function saveStaffForm(e: FormEvent) {
    e.preventDefault();
    if (!editing?.name) return;
    await fetch("/api/admin/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "save_staff",
        ...editing,
        active: editing.active !== false,
        service_ids: editing.service_ids || [],
      }),
    });
    setEditing(null);
    showToast("Staff saved");
    await refresh();
  }

  async function saveSchedules() {
    if (!scheduleStaff) return;
    const payload = weekDraft
      .filter((d) => d.enabled)
      .map((d) => ({
        weekday: d.weekday,
        start_time: d.start_time,
        end_time: d.end_time,
        break_start: d.break_start || null,
        break_end: d.break_end || null,
      }));
    await fetch("/api/admin/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "save_schedules",
        staff_id: scheduleStaff.id,
        schedules: payload,
      }),
    });
    setScheduleStaff(null);
    showToast("Schedule saved");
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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-ink">
            Staff &amp; Schedules ({data.staff.length})
          </h2>
          <p className="text-xs text-ink-soft">
            Assign services, edit weekly shifts, and block days off or
            KindlyBook appointments.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              name: "",
              role: "Stylist",
              bio: "",
              photo_url: "",
              active: true,
              service_ids: data.services.map((s) => s.id),
            })
          }
          className="inline-flex items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-xs font-semibold text-white"
        >
          <Plus className="h-3.5 w-3.5" />
          Add staff
        </button>
      </div>

      {editing && (
        <form
          onSubmit={saveStaffForm}
          className="space-y-4 rounded-2xl border border-border bg-cream-alt p-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg font-bold text-ink">
              {editing.id ? "Edit staff" : "Add staff member"}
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
              placeholder="Staff name *"
              className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm"
            />
            <input
              value={editing.role || ""}
              onChange={(e) => setEditing({ ...editing, role: e.target.value })}
              placeholder="Role (e.g. Braider / stylist)"
              className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm"
            />
            <input
              value={editing.photo_url || ""}
              onChange={(e) =>
                setEditing({ ...editing, photo_url: e.target.value })
              }
              placeholder="Photo URL (optional)"
              className="rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm sm:col-span-2"
            />
          </div>
          <div>
            <p className="mb-2 text-xs font-semibold text-ink">
              Assigned services ({(editing.service_ids || []).length}/
              {data.services.length})
            </p>
            <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto">
              {data.services.map((s) => {
                const ids = editing.service_ids || [];
                const on = ids.includes(s.id);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        service_ids: on
                          ? ids.filter((x) => x !== s.id)
                          : [...ids, s.id],
                      })
                    }
                    className={`rounded-full border px-3 py-1 text-xs font-medium ${
                      on
                        ? "border-brand bg-brand text-white"
                        : "border-border bg-white text-ink-soft"
                    }`}
                  >
                    {s.name}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-full bg-brand px-5 py-2 text-xs font-semibold text-white"
            >
              Save staff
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

      {/* Weekly Schedule Editor */}
      {scheduleStaff && (
        <div className="space-y-4 rounded-2xl border border-brand/30 bg-white p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg font-bold text-ink">
              Weekly schedule — {scheduleStaff.name}
            </h3>
            <button type="button" onClick={() => setScheduleStaff(null)}>
              <X className="h-4 w-4 text-ink-soft" />
            </button>
          </div>
          <div className="space-y-2.5">
            {weekDraft.map((day, idx) => (
              <div
                key={day.weekday}
                className="flex flex-wrap items-center gap-2.5 rounded-xl border border-border bg-cream/40 px-3 py-2 text-xs"
              >
                <label className="flex w-16 items-center gap-1.5 font-semibold text-ink">
                  <input
                    type="checkbox"
                    checked={day.enabled}
                    onChange={(e) => {
                      const next = [...weekDraft];
                      next[idx] = { ...day, enabled: e.target.checked };
                      setWeekDraft(next);
                    }}
                    className="accent-brand"
                  />
                  {WEEKDAYS[day.weekday]}
                </label>
                {day.enabled ? (
                  <>
                    <input
                      type="time"
                      value={day.start_time}
                      onChange={(e) => {
                        const next = [...weekDraft];
                        next[idx] = { ...day, start_time: e.target.value };
                        setWeekDraft(next);
                      }}
                      className="rounded-lg border border-border bg-white px-2 py-1"
                    />
                    <span>to</span>
                    <input
                      type="time"
                      value={day.end_time}
                      onChange={(e) => {
                        const next = [...weekDraft];
                        next[idx] = { ...day, end_time: e.target.value };
                        setWeekDraft(next);
                      }}
                      className="rounded-lg border border-border bg-white px-2 py-1"
                    />
                    <span className="text-ink-soft">Break:</span>
                    <input
                      type="time"
                      value={day.break_start}
                      onChange={(e) => {
                        const next = [...weekDraft];
                        next[idx] = { ...day, break_start: e.target.value };
                        setWeekDraft(next);
                      }}
                      className="rounded-lg border border-border bg-white px-2 py-1"
                    />
                    <input
                      type="time"
                      value={day.break_end}
                      onChange={(e) => {
                        const next = [...weekDraft];
                        next[idx] = { ...day, break_end: e.target.value };
                        setWeekDraft(next);
                      }}
                      className="rounded-lg border border-border bg-white px-2 py-1"
                    />
                  </>
                ) : (
                  <span className="text-ink-soft">Day off</span>
                )}
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={saveSchedules}
              className="rounded-full bg-brand px-5 py-2 text-xs font-semibold text-white"
            >
              Save weekly schedule
            </button>
            <button
              type="button"
              onClick={() => setScheduleStaff(null)}
              className="rounded-full border border-border bg-white px-5 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Staff List */}
      <div className="grid gap-3 sm:grid-cols-2">
        {data.staff.map((st) => (
          <div
            key={st.id}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-border bg-white p-5"
          >
            <div>
              <p className="font-serif text-lg font-bold text-ink">{st.name}</p>
              <p className="text-xs text-ink-soft">
                {st.role} · {st.service_ids.length} services assigned
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => openSchedule(st)}
                className="rounded-full border border-brand/30 bg-cream-alt px-3 py-1.5 text-xs font-semibold text-brand"
              >
                Weekly schedule
              </button>
              <button
                type="button"
                onClick={() => setEditing(st)}
                className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (!window.confirm(`Remove ${st.name}?`)) return;
                  await fetch(`/api/admin/staff?id=${st.id}`, {
                    method: "DELETE",
                  });
                  showToast("Staff removed");
                  await refresh();
                }}
                className="ml-auto p-1 text-ink-soft hover:text-brand"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Block Dates / Days Off */}
      <div className="space-y-4 rounded-2xl border border-border bg-white p-5">
        <h3 className="font-serif text-lg font-bold text-ink">
          Blocked Dates &amp; Days Off ({data.exceptions.length})
        </h3>
        <form onSubmit={addBlock} className="grid gap-3 sm:grid-cols-4">
          <select
            value={blockStaffId}
            onChange={(e) => setBlockStaffId(e.target.value)}
            className="rounded-xl border border-border bg-cream px-3 py-2 text-xs"
          >
            <option value="">Whole salon</option>
            {data.staff.map((st) => (
              <option key={st.id} value={st.id}>
                {st.name}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={blockDate}
            onChange={(e) => setBlockDate(e.target.value)}
            className="rounded-xl border border-border bg-cream px-3 py-2 text-xs"
          />
          <input
            value={blockReason}
            onChange={(e) => setBlockReason(e.target.value)}
            placeholder="Reason (holiday, day off...)"
            className="rounded-xl border border-border bg-cream px-3 py-2 text-xs"
          />
          <button
            type="submit"
            className="rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white"
          >
            Block date
          </button>
        </form>

        {data.exceptions.length > 0 && (
          <div className="divide-y divide-border rounded-xl border border-border">
            {data.exceptions.map((ex) => {
              const st = ex.staff_id
                ? data.staff.find((s) => s.id === ex.staff_id)
                : null;
              return (
                <div
                  key={ex.id}
                  className="flex items-center justify-between px-4 py-2.5 text-xs"
                >
                  <div>
                    <span className="font-semibold text-ink">{ex.date}</span> ·{" "}
                    <span>{st ? st.name : "Whole salon"}</span> ·{" "}
                    <span className="text-ink-soft">{ex.reason}</span>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/admin/staff?exceptionId=${ex.id}`, {
                        method: "DELETE",
                      });
                      showToast("Block removed");
                      await refresh();
                    }}
                    className="text-ink-soft hover:text-brand"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function DiscountsTab({ data, refresh, showToast }: TabProps) {
  const [code, setCode] = useState("");
  const [type, setType] = useState<"percent" | "fixed">("percent");
  const [value, setValue] = useState("");
  const [maxUses, setMaxUses] = useState("");

  async function createCode(e: FormEvent) {
    e.preventDefault();
    const numericVal =
      type === "fixed"
        ? Math.round(Number(value) * 100)
        : Math.round(Number(value));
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
    <div className="space-y-5">
      <div>
        <h2 className="font-serif text-2xl font-bold text-ink">
          Discount Codes ({(data.discountCodes || []).length})
        </h2>
        <p className="text-xs text-ink-soft">
          Create promo codes clients can apply during online booking.
        </p>
      </div>

      <form
        onSubmit={createCode}
        className="grid gap-3 rounded-2xl border border-border bg-cream-alt p-5 sm:grid-cols-4"
      >
        <input
          required
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="CODE (e.g. WELCOME10)"
          className="rounded-xl border border-border bg-white px-3 py-2 text-sm uppercase"
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value as "percent" | "fixed")}
          className="rounded-xl border border-border bg-white px-3 py-2 text-sm"
        >
          <option value="percent">Percent off (%)</option>
          <option value="fixed">Fixed amount off (₦)</option>
        </select>
        <input
          required
          type="number"
          min={1}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={type === "percent" ? "e.g. 10" : "e.g. 5000"}
          className="rounded-xl border border-border bg-white px-3 py-2 text-sm"
        />
        <div className="flex gap-2">
          <input
            type="number"
            min={1}
            value={maxUses}
            onChange={(e) => setMaxUses(e.target.value)}
            placeholder="Max uses"
            className="w-full rounded-xl border border-border bg-white px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="shrink-0 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white"
          >
            Add
          </button>
        </div>
      </form>

      <div className="space-y-2.5">
        {(data.discountCodes || []).length === 0 ? (
          <p className="rounded-2xl border border-border bg-white p-8 text-center text-sm text-ink-soft">
            No discount codes yet.
          </p>
        ) : (
          (data.discountCodes || []).map((d) => (
            <div
              key={d.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-white p-4 text-sm"
            >
              <div>
                <p className="font-bold text-ink">
                  {d.code}{" "}
                  {!d.active && (
                    <span className="ml-1 rounded-full bg-cream-alt px-2 py-0.5 text-[10px] font-semibold text-ink-soft">
                      Paused
                    </span>
                  )}
                </p>
                <p className="text-xs text-ink-soft">
                  {d.type === "percent"
                    ? `${d.value}% off`
                    : `${formatNaira(d.value)} off`}{" "}
                  · Used {d.uses}
                  {d.max_uses ? ` / ${d.max_uses}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    await fetch("/api/admin/discounts", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ ...d, active: !d.active }),
                    });
                    showToast(d.active ? "Code paused" : "Code activated");
                    await refresh();
                  }}
                  className="rounded-full border border-border px-3 py-1 text-xs font-semibold hover:border-brand"
                >
                  {d.active ? "Pause" : "Activate"}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/discounts?id=${d.id}`, {
                      method: "DELETE",
                    });
                    showToast("Code deleted");
                    await refresh();
                  }}
                  className="p-1 text-ink-soft hover:text-brand"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function CafeTab({ data, refresh, showToast }: TabProps) {
  const [catName, setCatName] = useState("");
  const [itemName, setItemName] = useState("");
  const [itemCatId, setItemCatId] = useState(
    data.cafe.categories[0]?.id || ""
  );
  const [itemPrice, setItemPrice] = useState("");
  const [itemDesc, setItemDesc] = useState("");

  async function addCat(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/cafe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "category", name: catName }),
    });
    if (res.ok) {
      const body = (await res.json()) as { category: { id: string } };
      if (!itemCatId) setItemCatId(body.category.id);
    }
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
        description: itemDesc,
        price_kobo: itemPrice === "" ? null : Math.round(Number(itemPrice) * 100),
        available: true,
      }),
    });
    setItemName("");
    setItemPrice("");
    setItemDesc("");
    showToast("Menu item added");
    await refresh();
  }

  async function toggleAvailable(item: CafeItemRecord) {
    await fetch("/api/admin/cafe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "item",
        ...item,
        available: !item.available,
      }),
    });
    showToast(item.available ? "Marked unavailable" : "Marked available");
    await refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-ink">
          TSS Café Menu ({data.cafe.items.length} items)
        </h2>
        <p className="text-xs text-ink-soft">
          Add real categories and menu items to display on /cafe.
        </p>
      </div>

      <form onSubmit={addCat} className="flex gap-2">
        <input
          required
          value={catName}
          onChange={(e) => setCatName(e.target.value)}
          placeholder="New category (e.g. Drinks, Pastries)"
          className="flex-1 rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm"
        />
        <button
          type="submit"
          className="rounded-full bg-brand px-5 py-2.5 text-xs font-semibold text-white"
        >
          Add category
        </button>
      </form>

      {data.cafe.categories.length > 0 && (
        <form
          onSubmit={addItem}
          className="grid gap-3 rounded-2xl border border-border bg-cream-alt p-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          <select
            value={itemCatId}
            onChange={(e) => setItemCatId(e.target.value)}
            className="rounded-xl border border-border bg-white px-3 py-2 text-sm"
          >
            {data.cafe.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            required
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            placeholder="Item name"
            className="rounded-xl border border-border bg-white px-3 py-2 text-sm"
          />
          <input
            type="number"
            min={0}
            value={itemPrice}
            onChange={(e) => setItemPrice(e.target.value)}
            placeholder="Price (₦, optional)"
            className="rounded-xl border border-border bg-white px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white"
          >
            Add menu item
          </button>
          <input
            value={itemDesc}
            onChange={(e) => setItemDesc(e.target.value)}
            placeholder="Short description (optional)"
            className="rounded-xl border border-border bg-white px-3 py-2 text-sm sm:col-span-2 lg:col-span-4"
          />
        </form>
      )}

      <div className="space-y-4">
        {data.cafe.categories.map((cat) => {
          const items = data.cafe.items.filter((i) => i.category_id === cat.id);
          return (
            <div
              key={cat.id}
              className="overflow-hidden rounded-2xl border border-border bg-white"
            >
              <div className="flex items-center justify-between border-b border-border bg-cream-alt px-4 py-3">
                <h3 className="font-serif text-lg font-bold text-ink">
                  {cat.name}
                </h3>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm(`Delete category ${cat.name}?`)) return;
                    await fetch(`/api/admin/cafe?categoryId=${cat.id}`, {
                      method: "DELETE",
                    });
                    showToast("Category deleted");
                    await refresh();
                  }}
                  className="text-xs font-semibold text-ink-soft hover:text-brand"
                >
                  Delete category
                </button>
              </div>
              {items.length === 0 ? (
                <p className="px-4 py-4 text-xs text-ink-soft">
                  No items in this category yet.
                </p>
              ) : (
                <div className="divide-y divide-border">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-sm"
                    >
                      <div>
                        <p className="font-medium text-ink">{item.name}</p>
                        {item.description && (
                          <p className="text-xs text-ink-soft">
                            {item.description}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-ink">
                          {item.price_kobo !== null
                            ? formatNaira(item.price_kobo)
                            : "In-store"}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleAvailable(item)}
                          className="rounded-full border border-border px-2.5 py-1 text-[11px] font-semibold"
                        >
                          {item.available ? "Available" : "Hidden"}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await fetch(`/api/admin/cafe?itemId=${item.id}`, {
                              method: "DELETE",
                            });
                            showToast("Item removed");
                            await refresh();
                          }}
                          className="p-1 text-ink-soft hover:text-brand"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
