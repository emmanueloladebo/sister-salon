import type {
  BookingRecord,
  ScheduleExceptionRecord,
  ServiceRecord,
  SiteSettings,
  StaffRecord,
  StaffScheduleRecord,
} from "./types";
import { lagosLocalToUtc, minutesToHHMM, timeToMinutes, toLagosDateString } from "./format";

export type TimeSlot = {
  startAt: string; // ISO UTC
  endAt: string; // ISO UTC
  label: string; // e.g. "9:30 am"
  staffId: string;
  staffName: string;
};

/** Calculate booking total duration, total price (null if any service has no price), and deposit due in kobo. */
export function calculateBookingPricing(
  selectedServices: ServiceRecord[],
  settings: SiteSettings,
  peopleByServiceId?: Record<string, number>,
  discount?: { type: "percent" | "fixed"; value: number } | null,
  paymentChoice: "part" | "full" = "part"
): {
  totalDurationMinutes: number;
  bufferMinutes: number;
  subtotalKobo: number;
  discountKobo: number;
  totalKobo: number;
  hasUnpricedService: boolean;
  retentionPercent: number;
  depositDueKobo: number;
  processingFeeKobo: number;
} {
  const getPeople = (id: string) => Math.max(1, Math.floor(peopleByServiceId?.[id] || 1));

  const totalDurationMinutes = selectedServices.reduce(
    (sum, s) => sum + s.duration_minutes * getPeople(s.id),
    0
  );
  const bufferMinutes = selectedServices.reduce(
    (max, s) => Math.max(max, s.buffer_minutes ?? settings.defaultBufferMinutes),
    settings.defaultBufferMinutes
  );
  const hasUnpricedService = selectedServices.some((s) => s.price_kobo === null);
  const subtotalKobo = hasUnpricedService
    ? 0
    : selectedServices.reduce(
        (sum, s) => sum + (s.price_kobo ?? 0) * getPeople(s.id),
        0
      );

  const retentionPercent = Math.min(100, Math.max(50, Number(settings.depositPercent) || 50));

  if (hasUnpricedService || subtotalKobo <= 0) {
    return {
      totalDurationMinutes,
      bufferMinutes,
      subtotalKobo: 0,
      discountKobo: 0,
      totalKobo: 0,
      hasUnpricedService: true,
      retentionPercent,
      depositDueKobo: 0,
      processingFeeKobo: 0,
    };
  }

  let discountKobo = 0;
  if (discount) {
    if (discount.type === "percent") {
      discountKobo = Math.round((subtotalKobo * Math.min(100, discount.value)) / 100);
    } else {
      discountKobo = Math.min(subtotalKobo, discount.value);
    }
  }
  const totalKobo = Math.max(0, subtotalKobo - discountKobo);

  // If client chose full payment, charge 100%; otherwise charge retention % (minimum 50%)
  let depositDueKobo = totalKobo;
  if (paymentChoice !== "full") {
    const single = selectedServices.length === 1 ? selectedServices[0] : null;
    if (single && single.deposit_type === "full") {
      depositDueKobo = totalKobo;
    } else if (single && single.deposit_type === "percent") {
      const pct = Math.min(100, Math.max(50, single.deposit_value || retentionPercent));
      depositDueKobo = Math.round((totalKobo * pct) / 100);
    } else if (single && single.deposit_type === "fixed") {
      const minFifty = Math.round((totalKobo * 50) / 100);
      depositDueKobo = Math.min(totalKobo, Math.max(minFifty, single.deposit_value));
    } else {
      depositDueKobo = Math.round((totalKobo * retentionPercent) / 100);
    }
  }

  const processingFeeKobo =
    depositDueKobo > 0 &&
    ((settings.processingFeePercent || 0) > 0 || (settings.processingFeeFlatKobo || 0) > 0)
      ? Math.round((depositDueKobo * (settings.processingFeePercent || 0)) / 100) +
        (settings.processingFeeFlatKobo || 0)
      : 0;

  return {
    totalDurationMinutes,
    bufferMinutes,
    subtotalKobo,
    discountKobo,
    totalKobo,
    hasUnpricedService: false,
    retentionPercent,
    depositDueKobo,
    processingFeeKobo,
  };
}

/** Return qualified active staff who are assigned to EVERY selected service. */
export function getQualifiedStaff(
  allStaff: StaffRecord[],
  serviceIds: string[]
): StaffRecord[] {
  return allStaff.filter(
    (s) =>
      s.active &&
      serviceIds.every((sid) => s.service_ids.includes(sid))
  );
}

function getWeekdayForLagosDate(dateStr: string): number {
  const dt = new Date(`${dateStr}T12:00:00+01:00`);
  return new Date(dt.toLocaleString("en-US", { timeZone: "Africa/Lagos" })).getDay();
}

function intervalsOverlap(
  aStart: number,
  aEnd: number,
  bStart: number,
  bEnd: number
): boolean {
  return aStart < bEnd && bStart < aEnd;
}

function format12h(mins: number): string {
  const h24 = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  const suffix = h24 >= 12 ? "pm" : "am";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

export function getAvailableSlotsForDate(params: {
  dateStr: string; // YYYY-MM-DD in Africa/Lagos
  serviceIds: string[];
  peopleByServiceId?: Record<string, number>;
  staffId: string; // "any" or staff id
  services: ServiceRecord[];
  staff: StaffRecord[];
  schedules: StaffScheduleRecord[];
  exceptions: ScheduleExceptionRecord[];
  bookings: BookingRecord[];
  settings: SiteSettings;
  now?: Date;
  excludeBookingId?: string;
}): TimeSlot[] {
  const now = params.now ?? new Date();
  const { settings, dateStr } = params;

  // Check booking window
  const todayStr = toLagosDateString(now);
  if (dateStr < todayStr) return [];
  const maxDate = new Date(now.getTime() + settings.bookingWindowDays * 24 * 60 * 60 * 1000);
  if (dateStr > toLagosDateString(maxDate)) return [];

  const selectedServices = params.services.filter(
    (s) => s.active && params.serviceIds.includes(s.id)
  );
  if (selectedServices.length === 0) return [];

  const { totalDurationMinutes, bufferMinutes } = calculateBookingPricing(
    selectedServices,
    settings,
    params.peopleByServiceId
  );

  // Salon-level hours for this date
  const weekday = getWeekdayForLagosDate(dateStr);
  const salonDayExceptions = params.exceptions.filter(
    (e) => e.staff_id === null && e.date === dateStr
  );
  if (salonDayExceptions.some((e) => e.type === "closed")) return [];

  let salonOpenMin = 0;
  let salonCloseMin = 24 * 60;

  if (!settings.open24Hours) {
    const dayCfg = settings.openingHours[String(weekday)];
    if (!dayCfg || dayCfg.closed) return [];
    salonOpenMin = timeToMinutes(dayCfg.open);
    salonCloseMin = timeToMinutes(dayCfg.close);
  }

  const specialSalon = salonDayExceptions.find((e) => e.type === "special_hours");
  if (specialSalon?.start_time && specialSalon?.end_time) {
    salonOpenMin = timeToMinutes(specialSalon.start_time);
    salonCloseMin = timeToMinutes(specialSalon.end_time);
  }

  // Whole-salon blocked windows
  const salonBlocks = salonDayExceptions
    .filter((e) => e.type === "blocked" && e.start_time && e.end_time)
    .map((e) => ({
      start: lagosLocalToUtc(dateStr, e.start_time!).getTime(),
      end: lagosLocalToUtc(dateStr, e.end_time!).getTime(),
    }));

  // Candidate staff
  const qualified = getQualifiedStaff(params.staff, params.serviceIds);
  const candidates =
    params.staffId === "any"
      ? qualified
      : qualified.filter((s) => s.id === params.staffId);
  if (candidates.length === 0) return [];

  const minStartMs = now.getTime() + settings.minNoticeMinutes * 60 * 1000;
  const step = Math.max(15, settings.slotStepMinutes || 30);

  // Active bookings & unexpired holds
  const activeBookings = params.bookings.filter((b) => {
    if (params.excludeBookingId && b.id === params.excludeBookingId) return false;
    if (b.status === "confirmed" || b.status === "pending_approval") return true;
    if (b.status === "pending_payment") {
      if (!b.hold_expires_at) return true;
      return new Date(b.hold_expires_at).getTime() > now.getTime();
    }
    return false;
  });

  const slotMap = new Map<number, TimeSlot>();

  for (const member of candidates) {
    const staffDayExceptions = params.exceptions.filter(
      (e) => e.staff_id === member.id && e.date === dateStr
    );
    if (staffDayExceptions.some((e) => e.type === "closed")) continue;

    const schedule = params.schedules.find(
      (sc) => sc.staff_id === member.id && sc.weekday === weekday
    );

    let workStartMin = salonOpenMin;
    let workEndMin = salonCloseMin;
    let breakStartMin: number | null = null;
    let breakEndMin: number | null = null;

    if (schedule) {
      workStartMin = Math.max(salonOpenMin, timeToMinutes(schedule.start_time));
      workEndMin = Math.min(salonCloseMin, timeToMinutes(schedule.end_time));
      if (schedule.break_start && schedule.break_end) {
        breakStartMin = timeToMinutes(schedule.break_start);
        breakEndMin = timeToMinutes(schedule.break_end);
      }
    } else if (params.schedules.some((sc) => sc.staff_id === member.id)) {
      // Staff has explicit schedule defined, and does NOT work on this weekday
      continue;
    }

    const specialStaff = staffDayExceptions.find((e) => e.type === "special_hours");
    if (specialStaff?.start_time && specialStaff?.end_time) {
      workStartMin = Math.max(salonOpenMin, timeToMinutes(specialStaff.start_time));
      workEndMin = Math.min(salonCloseMin, timeToMinutes(specialStaff.end_time));
    }

    const staffBlocks = [
      ...salonBlocks,
      ...staffDayExceptions
        .filter((e) => e.type === "blocked" && e.start_time && e.end_time)
        .map((e) => ({
          start: lagosLocalToUtc(dateStr, e.start_time!).getTime(),
          end: lagosLocalToUtc(dateStr, e.end_time!).getTime(),
        })),
    ];

    const staffBookings = activeBookings
      .filter((b) => b.staff_id === member.id)
      .map((b) => ({
        start: new Date(b.start_at).getTime(),
        end: new Date(b.end_at).getTime() + (b.buffer_minutes ?? settings.defaultBufferMinutes) * 60 * 1000,
      }));

    for (
      let startMin = workStartMin;
      startMin + totalDurationMinutes <= workEndMin;
      startMin += step
    ) {
      // Respect break time
      if (
        breakStartMin !== null &&
        breakEndMin !== null &&
        intervalsOverlap(startMin, startMin + totalDurationMinutes, breakStartMin, breakEndMin)
      ) {
        continue;
      }

      const startUtc = lagosLocalToUtc(dateStr, minutesToHHMM(startMin));
      const startMs = startUtc.getTime();
      if (startMs < minStartMs) continue;

      const endUtc = new Date(startMs + totalDurationMinutes * 60 * 1000);
      const endWithBufferMs = endUtc.getTime() + bufferMinutes * 60 * 1000;

      // Check blocked windows
      if (staffBlocks.some((blk) => intervalsOverlap(startMs, endUtc.getTime(), blk.start, blk.end))) {
        continue;
      }

      // Check existing bookings (including buffer)
      if (
        staffBookings.some((bk) =>
          intervalsOverlap(startMs, endWithBufferMs, bk.start, bk.end)
        )
      ) {
        continue;
      }

      // First qualified staff wins for "any available"
      if (!slotMap.has(startMin)) {
        slotMap.set(startMin, {
          startAt: startUtc.toISOString(),
          endAt: endUtc.toISOString(),
          label: format12h(startMin),
          staffId: member.id,
          staffName: member.name,
        });
      }
    }
  }

  return Array.from(slotMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([, slot]) => slot);
}
