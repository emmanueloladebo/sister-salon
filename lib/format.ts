export const LAGOS_TZ = "Africa/Lagos";

export function formatNaira(kobo: number | null | undefined): string {
  if (kobo === null || kobo === undefined) return "Price confirmed at salon";
  const naira = Math.round(kobo / 100);
  return `₦${naira.toLocaleString("en-NG")}`;
}

export function formatNairaOrFree(kobo: number): string {
  if (kobo <= 0) return "Free";
  return `₦${Math.round(kobo / 100).toLocaleString("en-NG")}`;
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hrs = Math.floor(minutes / 60);
  const rem = minutes % 60;
  if (rem === 0) return hrs === 1 ? "1 hr" : `${hrs} hrs`;
  return `${hrs} hr ${rem} min`;
}

export function formatLagosTime(isoUtc: string): string {
  return new Intl.DateTimeFormat("en-NG", {
    timeZone: LAGOS_TZ,
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
    .format(new Date(isoUtc))
    .toLowerCase();
}

export function formatLagosDate(isoUtc: string): string {
  return new Intl.DateTimeFormat("en-NG", {
    timeZone: LAGOS_TZ,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(isoUtc));
}

export function formatLagosDateShort(dateStr: string): string {
  // dateStr is YYYY-MM-DD in Africa/Lagos
  const dt = new Date(`${dateStr}T12:00:00+01:00`);
  return new Intl.DateTimeFormat("en-NG", {
    timeZone: LAGOS_TZ,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(dt);
}

/** Return YYYY-MM-DD in Africa/Lagos for a Date */
export function toLagosDateString(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: LAGOS_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const y = parts.find((p) => p.type === "year")?.value ?? "2026";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${d}`;
}

/** Convert HH:MM in Africa/Lagos on date YYYY-MM-DD to UTC Date (Lagos is UTC+1 year-round, no DST). */
export function lagosLocalToUtc(dateStr: string, timeHHMM: string): Date {
  const [hh, mm] = timeHHMM.split(":").map((n) => parseInt(n, 10));
  const paddedH = String(hh).padStart(2, "0");
  const paddedM = String(mm).padStart(2, "0");
  return new Date(`${dateStr}T${paddedH}:${paddedM}:00+01:00`);
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map((n) => parseInt(n, 10));
  return h * 60 + m;
}

export function minutesToHHMM(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function formatMinutes12h(mins: number): string {
  const h24 = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  const suffix = h24 >= 12 ? "pm" : "am";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

/** Loosely normalise Nigerian/international phone numbers for matching */
export function normalizeWhatsapp(input: string): string {
  const digits = input.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return digits;
  if (digits.startsWith("234") && digits.length >= 13) return `+${digits}`;
  if (digits.startsWith("0") && digits.length === 11) {
    return `+234${digits.slice(1)}`;
  }
  return digits;
}

export function isValidPhone(input: string): boolean {
  const digits = input.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15;
}

export function makeReference(prefix: "TSS" | "ORD"): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}-${code}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function csvEscape(value: string | number | null | undefined): string {
  const str = String(value ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function formatSalonHoursSummary(
  open24Hours: boolean,
  walkInHours: string
): string {
  if (open24Hours) return "Open 24 hours, Monday to Sunday";
  return `Open ${walkInHours} (appointments beyond walk-in hours with prior booking)`;
}
