"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Lock,
  MapPin,
  MessageCircle,
  Plus,
  Search,
  Tag,
  User,
  X,
} from "lucide-react";
import type { ServiceRecord, SiteSettings, StaffRecord } from "@/lib/types";
import { formatDuration, formatNaira, toLagosDateString } from "@/lib/format";

type SlotItem = {
  startAt: string;
  endAt: string;
  label: string;
  staffId: string;
  staffName: string;
};

type AppliedDiscount = {
  code: string;
  type: "percent" | "fixed";
  value: number;
};

type Props = {
  services: ServiceRecord[];
  staff: StaffRecord[];
  settings: SiteSettings;
  bachsReady: boolean;
  initialServiceSlug?: string;
  initialStaffSlug?: string;
};

const STEPS = [
  { id: 1, label: "Stylist", short: "Stylist" },
  { id: 2, label: "Services", short: "Services" },
  { id: 3, label: "Date & Time", short: "Time" },
  { id: 4, label: "Details", short: "Details" },
] as const;

function getDateParts(dateStr: string) {
  const dt = new Date(`${dateStr}T12:00:00+01:00`);
  const weekday = new Intl.DateTimeFormat("en-NG", {
    timeZone: "Africa/Lagos",
    weekday: "short",
  }).format(dt);
  const day = new Intl.DateTimeFormat("en-NG", {
    timeZone: "Africa/Lagos",
    day: "numeric",
  }).format(dt);
  const month = new Intl.DateTimeFormat("en-NG", {
    timeZone: "Africa/Lagos",
    month: "short",
  }).format(dt);
  const full = new Intl.DateTimeFormat("en-NG", {
    timeZone: "Africa/Lagos",
    weekday: "long",
    day: "numeric",
    month: "short",
  }).format(dt);
  return { weekday, day, month, full };
}

function getSlotHour(isoUtc: string): number {
  const h = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    hour: "2-digit",
    hour12: false,
  }).format(new Date(isoUtc));
  return parseInt(h, 10);
}

export default function BookingFlow({
  services,
  staff,
  settings,
  bachsReady,
  initialServiceSlug,
  initialStaffSlug,
}: Props) {
  const router = useRouter();
  const todayStr = useMemo(() => toLagosDateString(), []);

  const initialStaffId = useMemo(() => {
    if (!initialStaffSlug) return null;
    const found = staff.find((s) => s.slug === initialStaffSlug);
    return found ? found.id : null;
  }, [staff, initialStaffSlug]);

  const initialServiceIds = useMemo(() => {
    if (!initialServiceSlug) return [];
    const found = services.find((s) => s.slug === initialServiceSlug);
    return found ? [found.id] : [];
  }, [services, initialServiceSlug]);

  const [step, setStep] = useState(initialStaffId ? 2 : 1);
  const [selectedStaffId, setSelectedStaffId] = useState<string>(
    initialStaffId || "any"
  );

  const [selectedServiceIds, setSelectedServiceIds] =
    useState<string[]>(initialServiceIds);
  const [peopleMap, setPeopleMap] = useState<Record<string, number>>({});
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [datePage, setDatePage] = useState(0);
  const [slots, setSlots] = useState<SlotItem[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<SlotItem | null>(null);

  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [discountInput, setDiscountInput] = useState("");
  const [discountApplied, setDiscountApplied] =
    useState<AppliedDiscount | null>(null);
  const [discountError, setDiscountError] = useState("");
  const [applyingDiscount, setApplyingDiscount] = useState(false);
  const [agreedToPolicy, setAgreedToPolicy] = useState(false);

  const [paymentChoice, setPaymentChoice] = useState<"part" | "full">(
    Math.min(100, Math.max(50, settings.depositPercent || 50)) < 100
      ? "part"
      : "full"
  );

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const getPeople = (id: string) => Math.max(1, peopleMap[id] || 1);

  const staffServices = useMemo(() => {
    if (selectedStaffId === "any") return services;
    const member = staff.find((s) => s.id === selectedStaffId);
    if (!member) return services;
    return services.filter((sv) => member.service_ids.includes(sv.id));
  }, [selectedStaffId, staff, services]);

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(staffServices.map((s) => s.category)))],
    [staffServices]
  );

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return staffServices.filter((s) => {
      const catMatch =
        activeCategory === "All" || s.category === activeCategory;
      const qMatch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [staffServices, activeCategory, searchQuery]);

  const selectedServices = useMemo(
    () => services.filter((s) => selectedServiceIds.includes(s.id)),
    [services, selectedServiceIds]
  );

  const totalDuration = useMemo(
    () =>
      selectedServices.reduce(
        (sum, s) => sum + s.duration_minutes * getPeople(s.id),
        0
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedServices, peopleMap]
  );

  const hasUnpriced = useMemo(
    () => selectedServices.some((s) => s.price_kobo === null),
    [selectedServices]
  );

  const subtotalKobo = useMemo(
    () =>
      hasUnpriced
        ? 0
        : selectedServices.reduce(
            (sum, s) => sum + (s.price_kobo ?? 0) * getPeople(s.id),
            0
          ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [hasUnpriced, selectedServices, peopleMap]
  );

  const discountKobo = useMemo(() => {
    if (!discountApplied || subtotalKobo <= 0) return 0;
    if (discountApplied.type === "percent") {
      return Math.round(
        (subtotalKobo * Math.min(100, discountApplied.value)) / 100
      );
    }
    return Math.min(subtotalKobo, discountApplied.value);
  }, [discountApplied, subtotalKobo]);

  const totalAfterDiscountKobo = Math.max(0, subtotalKobo - discountKobo);

  const retentionPercent = Math.min(
    100,
    Math.max(50, Number(settings.depositPercent) || 50)
  );

  const partDepositKobo = useMemo(() => {
    if (hasUnpriced || totalAfterDiscountKobo <= 0) return 0;
    const single = selectedServices.length === 1 ? selectedServices[0] : null;
    if (single && single.deposit_type === "full") {
      return totalAfterDiscountKobo;
    }
    if (single && single.deposit_type === "percent") {
      const pct = Math.min(100, Math.max(50, single.deposit_value || retentionPercent));
      return Math.round((totalAfterDiscountKobo * pct) / 100);
    }
    if (single && single.deposit_type === "fixed") {
      const minFifty = Math.round((totalAfterDiscountKobo * 50) / 100);
      return Math.min(totalAfterDiscountKobo, Math.max(minFifty, single.deposit_value));
    }
    return Math.round((totalAfterDiscountKobo * retentionPercent) / 100);
  }, [hasUnpriced, totalAfterDiscountKobo, selectedServices, retentionPercent]);

  const effectivePartPercent =
    totalAfterDiscountKobo > 0
      ? Math.round((partDepositKobo / totalAfterDiscountKobo) * 100)
      : retentionPercent;

  const processingFeeConfigured =
    (settings.processingFeePercent || 0) > 0 ||
    (settings.processingFeeFlatKobo || 0) > 0;

  const dueBaseKobo =
    paymentChoice === "full" ? totalAfterDiscountKobo : partDepositKobo;

  const activeProcessingFeeKobo = useMemo(() => {
    if (hasUnpriced || dueBaseKobo <= 0 || !processingFeeConfigured) return 0;
    return (
      Math.round((dueBaseKobo * (settings.processingFeePercent || 0)) / 100) +
      (settings.processingFeeFlatKobo || 0)
    );
  }, [
    hasUnpriced,
    dueBaseKobo,
    processingFeeConfigured,
    settings.processingFeePercent,
    settings.processingFeeFlatKobo,
  ]);

  const totalWithFeeKobo = totalAfterDiscountKobo + activeProcessingFeeKobo;
  const dueNowKobo = !hasUnpriced && dueBaseKobo > 0 ? dueBaseKobo + activeProcessingFeeKobo : 0;
  const balanceAtSalonKobo = Math.max(0, totalAfterDiscountKobo - dueBaseKobo);
  const showPartOption = !hasUnpriced && totalAfterDiscountKobo > 0 && partDepositKobo < totalAfterDiscountKobo;
  const payingOnlineNow = !hasUnpriced && dueBaseKobo > 0;

  const dateOptions = useMemo(() => {
    const days = Math.min(30, Math.max(7, settings.bookingWindowDays || 30));
    const list: string[] = [];
    const now = new Date();
    for (let i = 0; i < days; i++) {
      const d = new Date(now.getTime() + i * 24 * 60 * 60 * 1000);
      list.push(toLagosDateString(d));
    }
    return list;
  }, [settings.bookingWindowDays]);

  const loadAvailability = useCallback(async () => {
    if (selectedServiceIds.length === 0) return;
    setLoadingSlots(true);
    setSelectedSlot(null);
    setError("");
    try {
      const params = new URLSearchParams({
        serviceIds: selectedServiceIds.join(","),
        people: JSON.stringify(peopleMap),
        staffId: selectedStaffId,
        date: selectedDate,
      });
      const res = await fetch(`/api/availability?${params.toString()}`);
      const data = (await res.json()) as { slots?: SlotItem[]; error?: string };
      if (!res.ok) {
        setError(data.error || "Could not load available times.");
        setSlots([]);
      } else {
        setSlots(data.slots || []);
      }
    } catch {
      setError("Could not load available times. Check your connection.");
      setSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  }, [selectedServiceIds, peopleMap, selectedStaffId, selectedDate]);

  useEffect(() => {
    if (step === 3) {
      loadAvailability();
    }
  }, [step, loadAvailability]);

  const groupedSlots = useMemo(() => {
    const morning: SlotItem[] = [];
    const afternoon: SlotItem[] = [];
    const evening: SlotItem[] = [];
    for (const s of slots) {
      const h = getSlotHour(s.startAt);
      if (h < 12) morning.push(s);
      else if (h < 17) afternoon.push(s);
      else evening.push(s);
    }
    return [
      { label: "Morning", items: morning },
      { label: "Afternoon", items: afternoon },
      { label: "Evening", items: evening },
    ].filter((g) => g.items.length > 0);
  }, [slots]);

  function selectStaffAndAdvance(id: string) {
    setSelectedStaffId(id);
    setActiveCategory("All");
    setSearchQuery("");
    if (id !== "any") {
      const member = staff.find((s) => s.id === id);
      if (member) {
        setSelectedServiceIds((prev) =>
          prev.filter((sid) => member.service_ids.includes(sid))
        );
      }
    }
    setSelectedSlot(null);
    setError("");
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function toggleService(id: string) {
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
    setSelectedSlot(null);
    setError("");
  }

  function adjustPeople(id: string, delta: number) {
    setPeopleMap((prev) => {
      const next = Math.max(1, Math.min(10, (prev[id] || 1) + delta));
      return { ...prev, [id]: next };
    });
    if (!selectedServiceIds.includes(id)) {
      setSelectedServiceIds((prev) => [...prev, id]);
    }
    setSelectedSlot(null);
  }

  async function applyDiscount() {
    setDiscountError("");
    const code = discountInput.trim().toUpperCase();
    if (!code) {
      setDiscountError("Enter a discount code.");
      return;
    }
    setApplyingDiscount(true);
    try {
      const res = await fetch("/api/discounts/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = (await res.json()) as AppliedDiscount & { error?: string };
      if (!res.ok) {
        setDiscountApplied(null);
        setDiscountError(data.error || "Invalid code.");
      } else {
        setDiscountApplied({
          code: data.code,
          type: data.type,
          value: data.value,
        });
        setDiscountInput(data.code);
      }
    } catch {
      setDiscountError("Could not validate code.");
    } finally {
      setApplyingDiscount(false);
    }
  }

  function goToStep(next: number) {
    setError("");
    setStep(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleNext() {
    setError("");
    if (step === 1) {
      if (staff.length === 0) {
        setError(
          "No staff profiles have been added yet. Please message us on WhatsApp or add staff in /admin."
        );
        return;
      }
      goToStep(2);
      return;
    }
    if (step === 2) {
      if (selectedServiceIds.length === 0) {
        setError("Select at least one service to continue.");
        return;
      }
      goToStep(3);
      return;
    }
    if (step === 3) {
      if (!selectedSlot) {
        setError("Pick a date and time slot.");
        return;
      }
      goToStep(4);
    }
  }

  async function handleCompleteBooking() {
    setError("");
    if (!selectedSlot) {
      setError("Please choose a date and time.");
      return;
    }
    if (!name.trim() || name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!whatsapp.trim() || whatsapp.replace(/\D/g, "").length < 10) {
      setError("Please enter a valid WhatsApp phone number.");
      return;
    }
    if (!agreedToPolicy) {
      setError("Please read and agree to our booking policy to continue.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceIds: selectedServiceIds,
          peopleByServiceId: peopleMap,
          discountCode: discountApplied?.code || undefined,
          staffId: selectedStaffId,
          startAt: selectedSlot.startAt,
          dateStr: selectedDate,
          name: name.trim(),
          whatsapp: whatsapp.trim(),
          email: email.trim() || undefined,
          notes: notes.trim() || undefined,
          paymentChoice,
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        checkoutUrl?: string;
        confirmationUrl?: string;
        reference?: string;
        manageToken?: string;
      };
      if (!res.ok) {
        setError(data.error || "Could not complete your booking.");
        return;
      }
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      if (data.reference && data.manageToken) {
        router.push(
          `/book/confirmation/${data.reference}?token=${encodeURIComponent(data.manageToken)}`
        );
      } else if (data.confirmationUrl) {
        window.location.href = data.confirmationUrl;
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const selectedStaffObj =
    selectedStaffId === "any"
      ? null
      : staff.find((s) => s.id === selectedStaffId) || null;
  const selectedDateLabel = getDateParts(selectedDate).full;

  const primaryActionLabel =
    step === 1
      ? "Browse Services"
      : step === 2
      ? "Pick Date & Time"
      : step === 3
      ? "Enter Details"
      : submitting
      ? "Confirming..."
      : dueNowKobo > 0
      ? `Pay ${formatNaira(dueNowKobo)} & Book`
      : "Confirm Booking";

  const onPrimaryAction = step === 4 ? handleCompleteBooking : handleNext;

  return (
    <div className="mx-auto w-full max-w-6xl overflow-x-clip px-4 pb-36 pt-6 sm:px-6 sm:pt-10 lg:pb-16">
      {/* Header + Segmented Pill Progress (fits 100% on mobile, no horizontal scroll) */}
      <div className="mb-7 flex flex-col gap-5 sm:mb-9 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold tracking-[0.16em] text-brand uppercase">
            The Salon Sisters NG
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {step === 1 && "Pick your stylist"}
            {step === 2 && "Build your appointment"}
            {step === 3 && "Choose a date & time"}
            {step === 4 && "Almost done"}
          </h1>
        </div>

        <ol
          aria-label="Booking progress"
          className="grid w-full grid-cols-4 gap-1 rounded-2xl border border-border bg-cream-alt p-1 sm:inline-flex sm:w-auto sm:rounded-full"
        >
          {STEPS.map((s) => {
            const active = step === s.id;
            const done = step > s.id;
            return (
              <li key={s.id} className="min-w-0">
                <button
                  type="button"
                  onClick={() => s.id < step && goToStep(s.id)}
                  disabled={s.id > step}
                  className={`flex w-full flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-2 text-[11px] font-semibold transition sm:flex-row sm:gap-1.5 sm:rounded-full sm:px-3.5 sm:text-xs ${
                    active
                      ? "bg-brand text-white"
                      : done
                      ? "text-ink hover:bg-white/80"
                      : "text-ink-soft/60"
                  }`}
                >
                  {done ? (
                    <Check className="h-3.5 w-3.5 text-brand" />
                  ) : (
                    <span className="opacity-75">{s.id}</span>
                  )}
                  <span className="truncate sm:hidden">{s.short}</span>
                  <span className="hidden sm:inline">{s.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Main Split: Warm Cream Workspace (left) + Signature Deep Burgundy Live Pass (right) */}
      <div className="grid items-start gap-7 lg:grid-cols-12">
        {/* LEFT WORKSPACE */}
        <div className="min-w-0 lg:col-span-8">
          {/* STEP 1: STYLIST CARDS */}
          {step === 1 && (
            <div className="space-y-4">
              <p className="text-sm text-ink-soft">
                Choose who should attend to you to see their services and real
                availability.
              </p>

              {staff.length === 0 ? (
                <div className="rounded-3xl border border-border bg-white p-8 text-sm text-ink-soft">
                  <h2 className="font-serif text-xl font-bold text-ink">
                    Staff profiles are being added
                  </h2>
                  <p className="mt-2 max-w-lg leading-relaxed">
                    Add your stylists and schedules in the admin dashboard. In
                    the meantime, clients can book directly on WhatsApp.
                  </p>
                  <a
                    href={settings.whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-hover"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Book on WhatsApp ({settings.whatsapp})
                  </a>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {/* Any available featured card */}
                  <button
                    type="button"
                    onClick={() => selectStaffAndAdvance("any")}
                    className={`group flex flex-col justify-between rounded-3xl border p-5 text-left transition hover:-translate-y-0.5 hover:border-brand ${
                      selectedStaffId === "any"
                        ? "border-brand bg-cream-alt"
                        : "border-border bg-white"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand text-white">
                        <User className="h-5 w-5" />
                      </div>
                      <span className="rounded-full bg-cream-alt px-3 py-1 text-[11px] font-semibold text-brand">
                        Fastest
                      </span>
                    </div>
                    <div className="mt-5">
                      <p className="font-serif text-xl font-bold text-ink">
                        Any available stylist
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                        See every service and get matched to the earliest open
                        slot.
                      </p>
                    </div>
                  </button>

                  {staff.map((member) => (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() => selectStaffAndAdvance(member.id)}
                      className={`group flex flex-col justify-between rounded-3xl border p-5 text-left transition hover:-translate-y-0.5 hover:border-brand ${
                        selectedStaffId === member.id
                          ? "border-brand bg-cream-alt"
                          : "border-border bg-white"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        {member.photo_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={member.photo_url}
                            alt={member.name}
                            className="h-12 w-12 rounded-2xl object-cover object-center"
                          />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cream-alt font-serif text-lg font-bold text-brand">
                            {member.name.slice(0, 1).toUpperCase()}
                          </div>
                        )}
                        <span className="rounded-full border border-border bg-cream px-2.5 py-1 text-[11px] font-medium text-ink-soft">
                          {member.service_ids.length} services
                        </span>
                      </div>
                      <div className="mt-5">
                        <p className="font-serif text-xl font-bold text-ink">
                          {member.name}
                        </p>
                        <p className="mt-0.5 text-xs text-ink-soft">
                          {member.role}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* STEP 2: MODERN 2-COLUMN SERVICE CARDS */}
          {step === 2 && (
            <div className="space-y-5">
              {/* Search + Category Pills */}
              <div className="space-y-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={`Search ${staffServices.length} services...`}
                    className="min-h-[46px] w-full rounded-2xl border border-border bg-white pl-11 pr-4 text-sm text-ink placeholder:text-ink-soft/70 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2 pb-1">
                  {categories.map((cat) => {
                    const active = activeCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setActiveCategory(cat)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                          active
                            ? "bg-brand-deep text-cream"
                            : "border border-border bg-white text-ink-soft hover:border-brand hover:text-brand"
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              {filteredServices.length === 0 ? (
                <div className="rounded-3xl border border-border bg-white p-10 text-center text-sm text-ink-soft">
                  No services match your filter.
                </div>
              ) : (
                <div className="grid gap-3.5 sm:grid-cols-2">
                  {filteredServices.map((service) => {
                    const selected = selectedServiceIds.includes(service.id);
                    const qty = getPeople(service.id);
                    return (
                      <article
                        key={service.id}
                        className={`flex h-full min-w-0 flex-col justify-between rounded-3xl border p-4 transition ${
                          selected
                            ? "border-brand bg-cream-alt ring-1 ring-brand"
                            : "border-border bg-white hover:border-brand/40"
                        }`}
                      >
                        <div>
                          <div className="flex items-start gap-3">
                            {service.image_url && (
                              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl bg-cream-alt">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={service.image_url}
                                  alt={service.name}
                                  className="h-full w-full object-cover object-center"
                                />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="text-[10px] font-semibold tracking-wider text-brand uppercase">
                                {service.category}
                              </p>
                              <h2 className="mt-0.5 font-serif text-base font-bold leading-snug text-ink">
                                {service.name}
                              </h2>
                            </div>
                          </div>

                          {service.description && (
                            <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-ink-soft">
                              {service.description}
                            </p>
                          )}
                        </div>

                        <div className="mt-4 flex items-center justify-between gap-2 border-t border-border/70 pt-3">
                          <div>
                            <p className="text-sm font-bold text-ink">
                              {service.price_kobo !== null
                                ? formatNaira(service.price_kobo)
                                : "In-salon"}
                            </p>
                            <p className="inline-flex items-center gap-1 text-[11px] text-ink-soft">
                              <Clock className="h-3 w-3 text-brand" />
                              {service.duration_minutes} min
                              {service.price_kobo !== null ? " / person" : ""}
                            </p>
                          </div>

                          {selected ? (
                            <div className="flex items-center gap-1.5">
                              <div className="inline-flex items-center rounded-full border border-brand/30 bg-white">
                                <button
                                  type="button"
                                  onClick={() => adjustPeople(service.id, -1)}
                                  aria-label="Decrease people"
                                  className="px-2.5 py-1 text-xs font-bold text-brand"
                                >
                                  −
                                </button>
                                <span className="min-w-[1.25rem] text-center text-xs font-bold text-ink">
                                  {qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => adjustPeople(service.id, 1)}
                                  aria-label="Increase people"
                                  className="px-2.5 py-1 text-xs font-bold text-brand"
                                >
                                  +
                                </button>
                              </div>
                              <button
                                type="button"
                                onClick={() => toggleService(service.id)}
                                aria-label={`Remove ${service.name}`}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-brand text-white"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => toggleService(service.id)}
                              className="inline-flex items-center gap-1 rounded-full border border-brand/30 bg-cream px-3.5 py-1.5 text-xs font-semibold text-brand transition hover:bg-brand hover:text-white"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              Add
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* STEP 3: DATE & TIME */}
          {step === 3 && (
            <div className="rounded-3xl border border-border bg-white p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-ink-soft">
                  Times in Lagos time (WAT) ·{" "}
                  <strong className="text-ink">
                    {formatDuration(totalDuration)}
                  </strong>{" "}
                  needed
                </p>
                <span className="rounded-full bg-cream-alt px-3 py-1 text-xs font-semibold text-brand">
                  {selectedStaffObj ? selectedStaffObj.name : "Any available"}
                </span>
              </div>

              <div className="mt-5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold tracking-wider text-ink-soft uppercase">
                    Select Date
                  </p>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={datePage === 0}
                      onClick={() => setDatePage((p) => Math.max(0, p - 1))}
                      className="rounded-full border border-border bg-cream px-2.5 py-1 text-xs font-semibold text-ink transition hover:border-brand disabled:opacity-40"
                    >
                      Prev
                    </button>
                    <button
                      type="button"
                      disabled={(datePage + 1) * 7 >= dateOptions.length}
                      onClick={() => setDatePage((p) => p + 1)}
                      className="rounded-full border border-border bg-cream px-2.5 py-1 text-xs font-semibold text-ink transition hover:border-brand disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                  {dateOptions.slice(datePage * 7, datePage * 7 + 7).map((d) => {
                    const active = selectedDate === d;
                    const parts = getDateParts(d);
                    const isToday = d === todayStr;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setSelectedDate(d)}
                        className={`flex min-w-0 flex-col items-center rounded-2xl border px-1.5 py-2.5 transition ${
                          active
                            ? "border-brand bg-brand text-white"
                            : "border-border bg-cream/60 text-ink hover:border-brand"
                        }`}
                      >
                        <span
                          className={`text-[10px] font-semibold uppercase ${
                            active ? "text-white/80" : "text-ink-soft"
                          }`}
                        >
                          {isToday ? "Today" : parts.weekday}
                        </span>
                        <span className="mt-0.5 font-serif text-lg font-bold sm:text-xl">
                          {parts.day}
                        </span>
                        <span
                          className={`text-[10px] ${
                            active ? "text-white/80" : "text-ink-soft"
                          }`}
                        >
                          {parts.month}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-7">
                {loadingSlots ? (
                  <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5">
                    {Array.from({ length: 10 }).map((_, i) => (
                      <div
                        key={i}
                        className="h-11 animate-pulse rounded-xl bg-cream-alt"
                      />
                    ))}
                  </div>
                ) : slots.length === 0 ? (
                  <div className="rounded-2xl border border-border bg-cream-alt p-6 text-sm text-ink-soft">
                    <p className="font-semibold text-ink">
                      No open slots on {selectedDateLabel}
                    </p>
                    <p className="mt-1">
                      Try another day above, or{" "}
                      <a
                        href={settings.whatsappLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-brand underline underline-offset-4"
                      >
                        message us on WhatsApp
                      </a>
                      .
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {groupedSlots.map((group) => (
                      <div key={group.label}>
                        <p className="mb-2.5 text-xs font-semibold tracking-wider text-ink-soft uppercase">
                          {group.label}
                        </p>
                        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5">
                          {group.items.map((slot) => {
                            const active =
                              selectedSlot?.startAt === slot.startAt;
                            return (
                              <button
                                key={slot.startAt}
                                type="button"
                                onClick={() => setSelectedSlot(slot)}
                                className={`min-h-[44px] rounded-xl border px-2 py-2 text-xs font-semibold transition sm:text-sm ${
                                  active
                                    ? "border-brand bg-brand text-white"
                                    : "border-border bg-cream/40 text-ink hover:border-brand hover:bg-cream-alt"
                                }`}
                              >
                                {slot.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 4: DETAILS */}
          {step === 4 && (
            <div className="space-y-5 rounded-3xl border border-border bg-white p-5 sm:p-8">
              <p className="text-sm text-ink-soft">
                No account or password needed. We only use this to confirm your
                booking.
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink">
                    Full name *
                  </label>
                  <input
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="min-h-[48px] w-full rounded-2xl border border-border bg-cream px-4 py-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-ink">
                    WhatsApp number *
                  </label>
                  <input
                    type="tel"
                    autoComplete="tel"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="e.g. 08012345678"
                    className="min-h-[48px] w-full rounded-2xl border border-border bg-cream px-4 py-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">
                  Email (optional, for confirmation &amp; reminders)
                </label>
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="min-h-[48px] w-full rounded-2xl border border-border bg-cream px-4 py-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-ink">
                  Notes for your stylist (optional)
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Hair length, bringing own extensions, child client, etc."
                  className="w-full rounded-2xl border border-border bg-cream px-4 py-3 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                />
              </div>

              {!hasUnpriced && totalAfterDiscountKobo > 0 && (
                <div className="space-y-2.5 pt-2">
                  <p className="text-xs font-semibold tracking-wider text-ink uppercase">
                    Payment option (required to confirm)
                  </p>
                  <div className={`grid gap-3 ${showPartOption ? "sm:grid-cols-2" : ""}`}>
                    {showPartOption && (
                      <label
                        className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-sm transition ${
                          paymentChoice === "part"
                            ? "border-brand bg-cream-alt ring-1 ring-brand"
                            : "border-border bg-cream/40"
                        }`}
                      >
                        <input
                          type="radio"
                          name="paymentChoice"
                          checked={paymentChoice === "part"}
                          onChange={() => setPaymentChoice("part")}
                          className="mt-1 accent-brand"
                        />
                        <span>
                          <span className="block font-semibold text-ink">
                            Pay part ({effectivePartPercent}% retention)
                          </span>
                          <span className="text-xs text-ink-soft">
                            {formatNaira(partDepositKobo)} now ·{" "}
                            {formatNaira(
                              totalAfterDiscountKobo - partDepositKobo
                            )}{" "}
                            at salon
                          </span>
                        </span>
                      </label>
                    )}
                    <label
                      className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-sm transition ${
                        paymentChoice === "full" || !showPartOption
                          ? "border-brand bg-cream-alt ring-1 ring-brand"
                          : "border-border bg-cream/40"
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentChoice"
                        checked={paymentChoice === "full" || !showPartOption}
                        onChange={() => setPaymentChoice("full")}
                        className="mt-1 accent-brand"
                      />
                      <span>
                        <span className="block font-semibold text-ink">
                          Pay full (100%)
                        </span>
                        <span className="text-xs text-ink-soft">
                          {formatNaira(totalAfterDiscountKobo)} now · ₦0 at salon
                        </span>
                      </span>
                    </label>
                  </div>
                  {!bachsReady && (
                    <p className="text-xs text-ink-soft">
                      Note: Online payment is finishing setup — check back shortly to pay online.
                    </p>
                  )}
                </div>
              )}

              <label className="mt-2 flex cursor-pointer items-start gap-3 rounded-2xl border border-border bg-cream-alt/70 p-4 text-xs leading-relaxed text-ink-soft sm:text-sm">
                <input
                  type="checkbox"
                  checked={agreedToPolicy}
                  onChange={(e) => {
                    setAgreedToPolicy(e.target.checked);
                    if (e.target.checked) setError("");
                  }}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-brand"
                />
                <span>
                  I have read and agree to the{" "}
                  <Link
                    href="/booking-policy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-brand underline underline-offset-4 hover:text-ink"
                  >
                    Booking Policy
                  </Link>{" "}
                  (including retainer, 48-hour reschedule, 72-hour hair prep,
                  and late arrival terms).
                </span>
              </label>

              <div className="flex items-start gap-2 pt-1 text-xs leading-relaxed text-ink-soft">
                <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
                <p>No account required. Your details are used only for this booking.</p>
              </div>
            </div>
          )}

          {error && (
            <p className="mt-4 rounded-2xl border border-brand/30 bg-cream-alt px-4 py-3 text-xs font-medium text-brand">
              {error}
            </p>
          )}

          {step > 1 && (
            <button
              type="button"
              onClick={() => goToStep(step - 1)}
              className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-soft transition hover:text-brand"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to {STEPS[step - 2].label}
            </button>
          )}
        </div>

        {/* RIGHT: SIGNATURE DEEP BURGUNDY STICKY APPOINTMENT PASS */}
        <aside className="min-w-0 lg:sticky lg:top-24 lg:col-span-4">
          <div className="rounded-3xl bg-brand-deep p-6 text-cream">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold tracking-[0.16em] text-cream/65 uppercase">
                Your Appointment
              </p>
              {totalDuration > 0 && (
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-cream">
                  {formatDuration(totalDuration)}
                </span>
              )}
            </div>

            {/* Selected Stylist */}
            <div className="mt-4 flex items-center justify-between gap-2 border-b border-white/15 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-xs font-bold text-white">
                  {selectedStaffObj ? (
                    selectedStaffObj.name.slice(0, 1).toUpperCase()
                  ) : (
                    <User className="h-4 w-4" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">
                    {selectedSlot?.staffName ||
                      selectedStaffObj?.name ||
                      "Any available"}
                  </p>
                  <p className="text-[11px] text-cream/70">Stylist</p>
                </div>
              </div>
              {step > 1 && (
                <button
                  type="button"
                  onClick={() => goToStep(1)}
                  className="text-[11px] font-semibold text-cream/85 underline underline-offset-4 hover:text-white"
                >
                  Change
                </button>
              )}
            </div>

            {/* Selected Services */}
            <div className="border-b border-white/15 py-4">
              {selectedServices.length === 0 ? (
                <p className="text-xs leading-relaxed text-cream/70">
                  Add services from the list to see your live breakdown here.
                </p>
              ) : (
                <ul className="max-h-52 space-y-2.5 overflow-y-auto pr-1 text-xs">
                  {selectedServices.map((s) => (
                    <li
                      key={s.id}
                      className="flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-white">
                          {s.name}
                          {getPeople(s.id) > 1 ? ` × ${getPeople(s.id)}` : ""}
                        </p>
                        <p className="text-[11px] text-cream/65">
                          {s.duration_minutes * getPeople(s.id)} min
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className="font-semibold text-cream">
                          {s.price_kobo !== null
                            ? formatNaira(s.price_kobo * getPeople(s.id))
                            : "In-salon"}
                        </span>
                        <button
                          type="button"
                          onClick={() => toggleService(s.id)}
                          aria-label={`Remove ${s.name}`}
                          className="text-cream/60 hover:text-white"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Selected Slot */}
            {selectedSlot && (
              <div className="border-b border-white/15 py-3.5 text-xs">
                <p className="font-semibold text-white">
                  {selectedDateLabel} · {selectedSlot.label}
                </p>
                <p className="mt-1 inline-flex items-center gap-1 text-cream/70">
                  <MapPin className="h-3 w-3" />
                  {settings.address}
                </p>
              </div>
            )}

            {/* Discount Code */}
            {selectedServices.length > 0 && !hasUnpriced && subtotalKobo > 0 && (
              <div className="border-b border-white/15 py-3.5">
                <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-cream/70 uppercase">
                  <Tag className="h-3 w-3" />
                  Discount code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={discountInput}
                    onChange={(e) =>
                      setDiscountInput(e.target.value.toUpperCase())
                    }
                    placeholder="CODE"
                    className="w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs text-white uppercase placeholder:text-cream/50 focus:border-white focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={applyingDiscount}
                    onClick={applyDiscount}
                    className="shrink-0 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/25 disabled:opacity-50"
                  >
                    {applyingDiscount ? "..." : "Apply"}
                  </button>
                </div>
                {discountError && (
                  <p className="mt-1 text-[11px] text-cream/90">
                    {discountError}
                  </p>
                )}
                {discountApplied && (
                  <p className="mt-1 flex items-center justify-between text-[11px] text-cream">
                    <span>
                      {discountApplied.code} applied (
                      {discountApplied.type === "percent"
                        ? `${discountApplied.value}% off`
                        : `${formatNaira(discountApplied.value)} off`}
                      )
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setDiscountApplied(null);
                        setDiscountInput("");
                      }}
                      className="underline"
                    >
                      Remove
                    </button>
                  </p>
                )}
              </div>
            )}

            {/* Totals + Processing Fee */}
            {selectedServices.length > 0 && (
              <div className="space-y-1.5 py-4 text-xs sm:text-sm">
                {hasUnpriced ? (
                  <div className="flex justify-between font-bold text-white">
                    <span>Total</span>
                    <span>Confirmed at salon</span>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between text-cream/75">
                      <span>Subtotal</span>
                      <span>{formatNaira(subtotalKobo)}</span>
                    </div>
                    {discountKobo > 0 && (
                      <div className="flex justify-between text-cream">
                        <span>Discount</span>
                        <span>−{formatNaira(discountKobo)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-cream/75">
                      <span>
                        Processing fee
                        {(settings.processingFeePercent || 0) > 0
                          ? ` (${settings.processingFeePercent}%)`
                          : ""}
                      </span>
                      <span>
                        {activeProcessingFeeKobo > 0
                          ? formatNaira(activeProcessingFeeKobo)
                          : "₦0"}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-white/15 pt-2.5 text-base font-bold text-white">
                      <span>Total</span>
                      <span>{formatNaira(totalWithFeeKobo)}</span>
                    </div>
                    {payingOnlineNow && (
                      <>
                        <div className="flex justify-between text-xs text-cream/85">
                          <span>
                            Due now (
                            {paymentChoice === "full" || !showPartOption
                              ? "full"
                              : `${effectivePartPercent}%`}{" "}
                            + fee)
                          </span>
                          <span className="font-semibold">
                            {formatNaira(dueNowKobo)}
                          </span>
                        </div>
                        {balanceAtSalonKobo > 0 && (
                          <div className="flex justify-between text-xs text-cream/70">
                            <span>Balance at salon</span>
                            <span>{formatNaira(balanceAtSalonKobo)}</span>
                          </div>
                        )}
                      </>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Primary Action Button inside Sidebar */}
            <button
              type="button"
              disabled={
                submitting ||
                (step === 1 && staff.length === 0) ||
                (step === 2 && selectedServiceIds.length === 0) ||
                (step === 3 && !selectedSlot) ||
                (step === 4 && !agreedToPolicy)
              }
              onClick={onPrimaryAction}
              className="mt-2 hidden min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-cream px-6 py-3 text-sm font-bold text-brand-deep transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-50 lg:inline-flex"
            >
              {step === 4 && <Calendar className="h-4 w-4" />}
              {primaryActionLabel}
              {step < 4 && <ArrowRight className="h-4 w-4" />}
            </button>
          </div>
        </aside>
      </div>

      {/* Sticky Mobile Action Bar */}
      <div className="fixed inset-x-0 bottom-[62px] z-40 border-t border-white/10 bg-brand-deep px-4 py-3 text-cream lg:hidden">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-white">
              {selectedServices.length === 0
                ? selectedStaffObj?.name || "Choose services"
                : `${selectedServices.length} selected · ${formatDuration(totalDuration)}`}
            </p>
            {selectedServices.length > 0 && !hasUnpriced && (
              <p className="text-[11px] text-cream/85">
                Total: {formatNaira(totalWithFeeKobo)}
                {activeProcessingFeeKobo > 0
                  ? ` (incl. ${formatNaira(activeProcessingFeeKobo)} fee)`
                  : ""}
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={
              submitting ||
              (step === 1 && staff.length === 0) ||
              (step === 2 && selectedServiceIds.length === 0) ||
              (step === 3 && !selectedSlot) ||
              (step === 4 && !agreedToPolicy)
            }
            onClick={onPrimaryAction}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full bg-cream px-5 py-2.5 text-xs font-bold text-brand-deep transition hover:bg-white disabled:opacity-50 sm:text-sm"
          >
            {primaryActionLabel}
            {step < 4 && <ArrowRight className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>
    </div>
  );
}
