import crypto from "crypto";
import fs from "fs";
import path from "path";
import type {
  BookingRecord,
  BookingServiceSnapshot,
  CafeCategoryRecord,
  CafeItemRecord,
  ContactMessageRecord,
  CustomerRecord,
  DiscountCodeRecord,
  NewsletterSubscriberRecord,
  OrderItemSnapshot,
  OrderRecord,
  PaymentRecord,
  ProductRecord,
  ProductVariantRecord,
  ScheduleExceptionRecord,
  ServiceRecord,
  SiteSettings,
  StaffRecord,
  StaffScheduleRecord,
  WebhookEventRecord,
} from "./types";

export const DEFAULT_SETTINGS: SiteSettings = {
  businessName: "The Salon Sisters NG",
  brandLine: "A DEOLASANNI Brand. Hair. Café. Community.",
  address: "No 1 Ayigoro, Lekki",
  mapQuery: "No 1 Ayigoro, Lekki, Lagos",
  whatsapp: "09164341090",
  whatsappLink: "https://wa.me/2349164341090",
  instagramHandle: "@thesalonsisters.ng",
  instagramUrl: "https://www.instagram.com/thesalonsisters.ng/",
  cafeDriveMenuUrl:
    "https://drive.google.com/file/d/1mm-DtyLkcV_wupSlfhmmjLevwmGcylFM/view?usp=drivesdk",
  kindlyBookUrl: "https://kindlybook.me/TheSalonSistersNG",
  open24Hours: false,
  walkInHours: "8am to 8pm daily",
  cafeHours: "9am to 7pm daily",
  openingHours: {
    "0": { open: "08:00", close: "20:00", closed: false },
    "1": { open: "08:00", close: "20:00", closed: false },
    "2": { open: "08:00", close: "20:00", closed: false },
    "3": { open: "08:00", close: "20:00", closed: false },
    "4": { open: "08:00", close: "20:00", closed: false },
    "5": { open: "08:00", close: "20:00", closed: false },
    "6": { open: "08:00", close: "20:00", closed: false },
  },
  bookingWindowDays: 30,
  minNoticeMinutes: 60,
  slotStepMinutes: 30,
  defaultBufferMinutes: 10,
  depositMode: "percent",
  depositPercent: 50,
  depositFixedKobo: 0,
  payAtSalonEnabled: false,
  processingFeePercent: 0,
  processingFeeFlatKobo: 0,
  cancelWindowHours: 12,
  cancellationPolicyText:
    "Free reschedule or cancel up to 12 hours before your appointment. Refunds for deposits are handled manually by the salon.",
  deliveryEnabled: false,
  deliveryFeeKobo: 0,
  announcementText: "",
  emailDisplay: "",
};

type LocalDb = {
  settings: SiteSettings;
  services: ServiceRecord[];
  staff: StaffRecord[];
  staff_schedules: StaffScheduleRecord[];
  schedule_exceptions: ScheduleExceptionRecord[];
  customers: CustomerRecord[];
  bookings: BookingRecord[];
  booking_services: BookingServiceSnapshot[];
  products: ProductRecord[];
  product_variants: ProductVariantRecord[];
  orders: OrderRecord[];
  order_items: OrderItemSnapshot[];
  payments: PaymentRecord[];
  webhook_events: WebhookEventRecord[];
  cafe_categories: CafeCategoryRecord[];
  cafe_items: CafeItemRecord[];
  newsletter_subscribers: NewsletterSubscriberRecord[];
  contact_messages: ContactMessageRecord[];
  discount_codes: DiscountCodeRecord[];
};

function createSeedDb(): LocalDb {
  const now = new Date().toISOString();
  // Seed ONLY the six verified service categories — NO invented prices, NO invented staff, NO invented cafe items
  const services: ServiceRecord[] = [
    {
      id: "11111111-1111-4111-8111-111111111101",
      slug: "healthy-hair",
      name: "Healthy Hair",
      category: "Healthy Hair",
      description:
        "Care and treatments focused on keeping your natural hair neat and strong.",
      duration_minutes: 60,
      price_kobo: null,
      deposit_type: "default",
      deposit_value: 0,
      buffer_minutes: null,
      image_url: "/images/ponytail-sleek.jpg",
      active: true,
      sort_order: 1,
      created_at: now,
      updated_at: now,
    },
    {
      id: "11111111-1111-4111-8111-111111111102",
      slug: "installs",
      name: "Installs",
      category: "Installs",
      description:
        "Clean, flat lace installs styled to fit your face and last through the week.",
      duration_minutes: 120,
      price_kobo: null,
      deposit_type: "default",
      deposit_value: 0,
      buffer_minutes: null,
      image_url: "/images/install-straight.jpg",
      active: true,
      sort_order: 2,
      created_at: now,
      updated_at: now,
    },
    {
      id: "11111111-1111-4111-8111-111111111103",
      slug: "wig-services",
      name: "Wig Services",
      category: "Wig Services",
      description:
        "Wig prep, styling, and refresh done carefully inside the salon.",
      duration_minutes: 90,
      price_kobo: null,
      deposit_type: "default",
      deposit_value: 0,
      buffer_minutes: null,
      image_url: "/images/wig-bob.jpg",
      active: true,
      sort_order: 3,
      created_at: now,
      updated_at: now,
    },
    {
      id: "11111111-1111-4111-8111-111111111104",
      slug: "sew-in",
      name: "Sew-In",
      category: "Sew-In",
      description:
        "Secure, smooth sew-ins built for comfort and a neat everyday finish.",
      duration_minutes: 150,
      price_kobo: null,
      deposit_type: "default",
      deposit_value: 0,
      buffer_minutes: null,
      image_url: "/images/install-ginger.jpg",
      active: true,
      sort_order: 4,
      created_at: now,
      updated_at: now,
    },
    {
      id: "11111111-1111-4111-8111-111111111105",
      slug: "braids",
      name: "Braids",
      category: "Braids",
      description:
        "Neat stitch braids, cornrows, and braided updos for adults and kids.",
      duration_minutes: 180,
      price_kobo: null,
      deposit_type: "default",
      deposit_value: 0,
      buffer_minutes: null,
      image_url: "/images/braids-heart.jpg",
      active: true,
      sort_order: 5,
      created_at: now,
      updated_at: now,
    },
    {
      id: "11111111-1111-4111-8111-111111111106",
      slug: "ponytail",
      name: "Ponytail",
      category: "Ponytail",
      description:
        "Sleek high or low ponytails, straight or curled, ready for any outing.",
      duration_minutes: 60,
      price_kobo: null,
      deposit_type: "default",
      deposit_value: 0,
      buffer_minutes: null,
      image_url: "/images/ponytail-holiday.jpg",
      active: true,
      sort_order: 6,
      created_at: now,
      updated_at: now,
    },
  ];

  return {
    settings: { ...DEFAULT_SETTINGS },
    services,
    staff: [],
    staff_schedules: [],
    schedule_exceptions: [],
    customers: [],
    bookings: [],
    booking_services: [],
    products: [],
    product_variants: [],
    orders: [],
    order_items: [],
    payments: [],
    webhook_events: [],
    cafe_categories: [],
    cafe_items: [],
    newsletter_subscribers: [],
    contact_messages: [],
    discount_codes: [],
  };
}

export function isSupabaseConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

function getLocalDbPath(): string {
  const dir =
    process.env.VERCEL === "1"
      ? "/tmp"
      : path.join(process.cwd(), ".data");
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return path.join(dir, "salon-db.json");
}

let memoryFallback: LocalDb | null = null;

function readLocalDb(): LocalDb {
  try {
    const file = getLocalDbPath();
    if (!fs.existsSync(file)) {
      const seed = createSeedDb();
      fs.writeFileSync(file, JSON.stringify(seed, null, 2), "utf8");
      memoryFallback = seed;
      return seed;
    }
    const raw = fs.readFileSync(file, "utf8");
    const parsed = JSON.parse(raw) as LocalDb;
    memoryFallback = parsed;
    return parsed;
  } catch {
    if (!memoryFallback) memoryFallback = createSeedDb();
    return memoryFallback;
  }
}

function writeLocalDb(db: LocalDb): void {
  memoryFallback = db;
  try {
    const file = getLocalDbPath();
    fs.writeFileSync(file, JSON.stringify(db, null, 2), "utf8");
  } catch {
    // Ignore read-only fs errors; memoryFallback remains current
  }
}

// Helper for Supabase REST API calls when configured
// Supports both new `sb_secret_...` keys (apikey header only) and legacy `service_role` JWTs (apikey + Bearer).
async function sbFetch<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${process.env.SUPABASE_URL!.replace(/\/$/, "")}/rest/v1/${endpoint}`;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!.trim();
  const isNewSecretKey = key.startsWith("sb_secret_");
  const authHeaders: Record<string, string> = isNewSecretKey
    ? { apikey: key }
    : { apikey: key, Authorization: `Bearer ${key}` };

  const res = await fetch(url, {
    ...options,
    headers: {
      ...authHeaders,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...(options.headers || {}),
    },
    cache: "no-store",
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(`Supabase error (${res.status}): ${txt}`);
  }
  if (res.status === 204) return [] as unknown as T;
  return (await res.json()) as T;
}

// Simple in-process mutex for local transactional booking creation
let bookingLock: Promise<void> = Promise.resolve();
export async function withBookingLock<T>(fn: () => Promise<T>): Promise<T> {
  const previous = bookingLock;
  let release!: () => void;
  bookingLock = new Promise<void>((resolve) => {
    release = resolve;
  });
  await previous;
  try {
    return await fn();
  } finally {
    release();
  }
}

/* ==================== SETTINGS ==================== */
export async function getSettings(): Promise<SiteSettings> {
  if (isSupabaseConfigured()) {
    const rows = await sbFetch<Array<{ key: string; value: SiteSettings }>>(
      "settings?key=eq.site&select=key,value"
    );
    if (rows[0]?.value) return { ...DEFAULT_SETTINGS, ...rows[0].value };
    return { ...DEFAULT_SETTINGS };
  }
  return { ...DEFAULT_SETTINGS, ...readLocalDb().settings };
}

export async function updateSettings(patch: Partial<SiteSettings>): Promise<SiteSettings> {
  const current = await getSettings();
  const next: SiteSettings = { ...current, ...patch };
  if (isSupabaseConfigured()) {
    await sbFetch("settings?on_conflict=key", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=representation" },
      body: JSON.stringify([{ key: "site", value: next }]),
    });
    return next;
  }
  const db = readLocalDb();
  db.settings = next;
  writeLocalDb(db);
  return next;
}

/* ==================== SERVICES ==================== */
export async function listServices(onlyActive = false): Promise<ServiceRecord[]> {
  if (isSupabaseConfigured()) {
    const filter = onlyActive ? "&active=eq.true" : "";
    return sbFetch<ServiceRecord[]>(`services?select=*${filter}&order=sort_order.asc,name.asc`);
  }
  const db = readLocalDb();
  return db.services
    .filter((s) => (onlyActive ? s.active : true))
    .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name));
}

export async function saveService(
  input: Omit<ServiceRecord, "id" | "created_at" | "updated_at"> & { id?: string }
): Promise<ServiceRecord> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    if (input.id) {
      const { id, ...rest } = input;
      const rows = await sbFetch<ServiceRecord[]>(`services?id=eq.${id}`, {
        method: "PATCH",
        body: JSON.stringify(rest),
      });
      return rows[0];
    }
    const rows = await sbFetch<ServiceRecord[]>("services", {
      method: "POST",
      body: JSON.stringify([input]),
    });
    return rows[0];
  }
  const db = readLocalDb();
  if (input.id) {
    const idx = db.services.findIndex((s) => s.id === input.id);
    if (idx === -1) throw new Error("Service not found");
    db.services[idx] = { ...db.services[idx], ...input, updated_at: now };
    writeLocalDb(db);
    return db.services[idx];
  }
  const record: ServiceRecord = {
    ...input,
    id: crypto.randomUUID(),
    created_at: now,
    updated_at: now,
  };
  db.services.push(record);
  writeLocalDb(db);
  return record;
}

export async function deleteService(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    await sbFetch(`services?id=eq.${id}`, { method: "DELETE" });
    return;
  }
  const db = readLocalDb();
  db.services = db.services.filter((s) => s.id !== id);
  db.staff = db.staff.map((st) => ({
    ...st,
    service_ids: st.service_ids.filter((sid) => sid !== id),
  }));
  writeLocalDb(db);
}

/* ==================== STAFF & SCHEDULES ==================== */
export async function listStaff(onlyActive = false): Promise<StaffRecord[]> {
  if (isSupabaseConfigured()) {
    const filter = onlyActive ? "&active=eq.true" : "";
    const staffRows = await sbFetch<Omit<StaffRecord, "service_ids">[]>(
      `staff?select=*${filter}&order=sort_order.asc,name.asc`
    );
    const links = await sbFetch<Array<{ staff_id: string; service_id: string }>>(
      "staff_services?select=staff_id,service_id"
    );
    return staffRows.map((s) => ({
      ...s,
      service_ids: links.filter((l) => l.staff_id === s.id).map((l) => l.service_id),
    }));
  }
  const db = readLocalDb();
  return db.staff
    .filter((s) => (onlyActive ? s.active : true))
    .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name));
}

export async function saveStaff(
  input: Omit<StaffRecord, "id" | "created_at" | "updated_at"> & { id?: string }
): Promise<StaffRecord> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const { id, service_ids, ...rest } = input;
    let saved: Omit<StaffRecord, "service_ids">;
    if (id) {
      const rows = await sbFetch<Omit<StaffRecord, "service_ids">[]>(`staff?id=eq.${id}`, {
        method: "PATCH",
        body: JSON.stringify(rest),
      });
      saved = rows[0];
      await sbFetch(`staff_services?staff_id=eq.${id}`, { method: "DELETE" });
    } else {
      const rows = await sbFetch<Omit<StaffRecord, "service_ids">[]>("staff", {
        method: "POST",
        body: JSON.stringify([rest]),
      });
      saved = rows[0];
    }
    if (service_ids.length > 0) {
      await sbFetch("staff_services", {
        method: "POST",
        body: JSON.stringify(
          service_ids.map((service_id) => ({ staff_id: saved.id, service_id }))
        ),
      });
    }
    return { ...saved, service_ids };
  }
  const db = readLocalDb();
  if (input.id) {
    const idx = db.staff.findIndex((s) => s.id === input.id);
    if (idx === -1) throw new Error("Staff member not found");
    db.staff[idx] = { ...db.staff[idx], ...input, updated_at: now };
    writeLocalDb(db);
    return db.staff[idx];
  }
  const record: StaffRecord = {
    ...input,
    id: crypto.randomUUID(),
    created_at: now,
    updated_at: now,
  };
  db.staff.push(record);
  writeLocalDb(db);
  return record;
}

export async function deleteStaff(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    await sbFetch(`staff?id=eq.${id}`, { method: "DELETE" });
    return;
  }
  const db = readLocalDb();
  db.staff = db.staff.filter((s) => s.id !== id);
  db.staff_schedules = db.staff_schedules.filter((sc) => sc.staff_id !== id);
  db.schedule_exceptions = db.schedule_exceptions.filter((ex) => ex.staff_id !== id);
  writeLocalDb(db);
}

export async function listSchedules(staffId?: string): Promise<StaffScheduleRecord[]> {
  if (isSupabaseConfigured()) {
    const filter = staffId ? `&staff_id=eq.${staffId}` : "";
    return sbFetch<StaffScheduleRecord[]>(`staff_schedules?select=*${filter}&order=weekday.asc`);
  }
  const db = readLocalDb();
  return staffId
    ? db.staff_schedules.filter((sc) => sc.staff_id === staffId)
    : db.staff_schedules;
}

export async function replaceStaffSchedules(
  staffId: string,
  schedules: Omit<StaffScheduleRecord, "id" | "staff_id">[]
): Promise<StaffScheduleRecord[]> {
  if (isSupabaseConfigured()) {
    await sbFetch(`staff_schedules?staff_id=eq.${staffId}`, { method: "DELETE" });
    if (schedules.length === 0) return [];
    return sbFetch<StaffScheduleRecord[]>("staff_schedules", {
      method: "POST",
      body: JSON.stringify(schedules.map((sc) => ({ ...sc, staff_id: staffId }))),
    });
  }
  const db = readLocalDb();
  db.staff_schedules = db.staff_schedules.filter((sc) => sc.staff_id !== staffId);
  const created = schedules.map((sc) => ({
    ...sc,
    id: crypto.randomUUID(),
    staff_id: staffId,
  }));
  db.staff_schedules.push(...created);
  writeLocalDb(db);
  return created;
}

export async function listExceptions(): Promise<ScheduleExceptionRecord[]> {
  if (isSupabaseConfigured()) {
    return sbFetch<ScheduleExceptionRecord[]>(
      "schedule_exceptions?select=*&order=date.asc"
    );
  }
  return readLocalDb().schedule_exceptions.sort((a, b) => a.date.localeCompare(b.date));
}

export async function createException(
  input: Omit<ScheduleExceptionRecord, "id" | "created_at">
): Promise<ScheduleExceptionRecord> {
  if (isSupabaseConfigured()) {
    const rows = await sbFetch<ScheduleExceptionRecord[]>("schedule_exceptions", {
      method: "POST",
      body: JSON.stringify([input]),
    });
    return rows[0];
  }
  const db = readLocalDb();
  const record: ScheduleExceptionRecord = {
    ...input,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
  };
  db.schedule_exceptions.push(record);
  writeLocalDb(db);
  return record;
}

export async function deleteException(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    await sbFetch(`schedule_exceptions?id=eq.${id}`, { method: "DELETE" });
    return;
  }
  const db = readLocalDb();
  db.schedule_exceptions = db.schedule_exceptions.filter((e) => e.id !== id);
  writeLocalDb(db);
}

/* ==================== CUSTOMERS ==================== */
export async function upsertCustomer(input: {
  name: string;
  whatsapp: string;
  email?: string | null;
  notes?: string;
}): Promise<CustomerRecord> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const existing = await sbFetch<CustomerRecord[]>(
      `customers?whatsapp=eq.${encodeURIComponent(input.whatsapp)}&select=*`
    );
    if (existing[0]) {
      const rows = await sbFetch<CustomerRecord[]>(`customers?id=eq.${existing[0].id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: input.name,
          email: input.email ?? existing[0].email,
        }),
      });
      return rows[0];
    }
    const rows = await sbFetch<CustomerRecord[]>("customers", {
      method: "POST",
      body: JSON.stringify([
        {
          name: input.name,
          whatsapp: input.whatsapp,
          email: input.email || null,
          notes: input.notes || "",
        },
      ]),
    });
    return rows[0];
  }
  const db = readLocalDb();
  const found = db.customers.find((c) => c.whatsapp === input.whatsapp);
  if (found) {
    found.name = input.name;
    if (input.email) found.email = input.email;
    found.updated_at = now;
    writeLocalDb(db);
    return found;
  }
  const record: CustomerRecord = {
    id: crypto.randomUUID(),
    name: input.name,
    whatsapp: input.whatsapp,
    email: input.email || null,
    notes: input.notes || "",
    created_at: now,
    updated_at: now,
  };
  db.customers.push(record);
  writeLocalDb(db);
  return record;
}

/* ==================== BOOKINGS ==================== */
export async function expireStaleBookingHolds(): Promise<number> {
  const nowIso = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const rows = await sbFetch<BookingRecord[]>(
      `bookings?status=eq.pending_payment&hold_expires_at=lt.${encodeURIComponent(nowIso)}`,
      {
        method: "PATCH",
        body: JSON.stringify({ status: "expired" }),
      }
    );
    return rows.length;
  }
  const db = readLocalDb();
  let count = 0;
  for (const b of db.bookings) {
    if (
      b.status === "pending_payment" &&
      b.hold_expires_at &&
      b.hold_expires_at < nowIso
    ) {
      b.status = "expired";
      b.updated_at = nowIso;
      count++;
    }
  }
  if (count > 0) writeLocalDb(db);
  return count;
}

export async function listBookings(withRelations = true): Promise<BookingRecord[]> {
  if (isSupabaseConfigured()) {
    const bookings = await sbFetch<BookingRecord[]>(
      "bookings?select=*&order=start_at.asc"
    );
    if (!withRelations || bookings.length === 0) return bookings;
    const [bServices, customers, staff] = await Promise.all([
      sbFetch<BookingServiceSnapshot[]>("booking_services?select=*"),
      sbFetch<CustomerRecord[]>("customers?select=*"),
      sbFetch<Pick<StaffRecord, "id" | "name" | "role">[]>("staff?select=id,name,role"),
    ]);
    return bookings.map((b) => ({
      ...b,
      services: bServices.filter((bs) => bs.booking_id === b.id),
      customer: customers.find((c) => c.id === b.customer_id),
      staff: staff.find((s) => s.id === b.staff_id),
    }));
  }
  const db = readLocalDb();
  return db.bookings
    .slice()
    .sort((a, b) => a.start_at.localeCompare(b.start_at))
    .map((b) =>
      withRelations
        ? {
            ...b,
            services: db.booking_services.filter((bs) => bs.booking_id === b.id),
            customer: db.customers.find((c) => c.id === b.customer_id),
            staff: db.staff.find((s) => s.id === b.staff_id)
              ? {
                  id: b.staff_id,
                  name: db.staff.find((s) => s.id === b.staff_id)!.name,
                  role: db.staff.find((s) => s.id === b.staff_id)!.role,
                }
              : undefined,
          }
        : b
    );
}

export async function getBookingByReference(
  reference: string
): Promise<BookingRecord | null> {
  const all = await listBookings(true);
  return (
    all.find((b) => b.reference.toUpperCase() === reference.toUpperCase()) ?? null
  );
}

export async function createBookingRecord(
  booking: Omit<BookingRecord, "id" | "created_at" | "updated_at" | "services" | "customer" | "staff">,
  snapshots: Array<Omit<BookingServiceSnapshot, "id" | "booking_id">>
): Promise<BookingRecord> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const rows = await sbFetch<BookingRecord[]>("bookings", {
      method: "POST",
      body: JSON.stringify([booking]),
    });
    const created = rows[0];
    if (snapshots.length > 0) {
      await sbFetch("booking_services", {
        method: "POST",
        body: JSON.stringify(
          snapshots.map((s) => ({ ...s, booking_id: created.id }))
        ),
      });
    }
    return (await getBookingByReference(created.reference))!;
  }
  const db = readLocalDb();
  const created: BookingRecord = {
    ...booking,
    id: crypto.randomUUID(),
    created_at: now,
    updated_at: now,
  };
  db.bookings.push(created);
  db.booking_services.push(
    ...snapshots.map((s) => ({
      ...s,
      id: crypto.randomUUID(),
      booking_id: created.id,
    }))
  );
  writeLocalDb(db);
  return (await getBookingByReference(created.reference))!;
}

export async function updateBooking(
  id: string,
  patch: Partial<Omit<BookingRecord, "id" | "services" | "customer" | "staff">>
): Promise<BookingRecord> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const rows = await sbFetch<BookingRecord[]>(`bookings?id=eq.${id}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
    return (await getBookingByReference(rows[0].reference))!;
  }
  const db = readLocalDb();
  const idx = db.bookings.findIndex((b) => b.id === id);
  if (idx === -1) throw new Error("Booking not found");
  db.bookings[idx] = { ...db.bookings[idx], ...patch, updated_at: now };
  writeLocalDb(db);
  return (await getBookingByReference(db.bookings[idx].reference))!;
}

/* ==================== PRODUCTS & ORDERS ==================== */
export async function listProducts(onlyActive = false): Promise<ProductRecord[]> {
  if (isSupabaseConfigured()) {
    const filter = onlyActive ? "&active=eq.true" : "";
    const products = await sbFetch<ProductRecord[]>(
      `products?select=*${filter}&order=created_at.desc`
    );
    const variants = await sbFetch<ProductVariantRecord[]>(
      "product_variants?select=*"
    );
    return products.map((p) => ({
      ...p,
      variants: variants.filter((v) => v.product_id === p.id && (!onlyActive || v.active)),
    }));
  }
  const db = readLocalDb();
  return db.products
    .filter((p) => (onlyActive ? p.active : true))
    .map((p) => ({
      ...p,
      variants: db.product_variants.filter(
        (v) => v.product_id === p.id && (!onlyActive || v.active)
      ),
    }));
}

export async function getProductBySlug(slug: string): Promise<ProductRecord | null> {
  const all = await listProducts(false);
  return all.find((p) => p.slug === slug) ?? null;
}

export async function saveProduct(
  input: Omit<ProductRecord, "id" | "created_at" | "updated_at"> & { id?: string }
): Promise<ProductRecord> {
  const now = new Date().toISOString();
  const { variants, ...productData } = input;
  if (isSupabaseConfigured()) {
    let saved: ProductRecord;
    if (productData.id) {
      const { id, ...rest } = productData;
      const rows = await sbFetch<ProductRecord[]>(`products?id=eq.${id}`, {
        method: "PATCH",
        body: JSON.stringify(rest),
      });
      saved = rows[0];
      if (variants) {
        await sbFetch(`product_variants?product_id=eq.${id}`, { method: "DELETE" });
      }
    } else {
      const rows = await sbFetch<ProductRecord[]>("products", {
        method: "POST",
        body: JSON.stringify([productData]),
      });
      saved = rows[0];
    }
    if (variants && variants.length > 0) {
      await sbFetch("product_variants", {
        method: "POST",
        body: JSON.stringify(
          variants.map((v) => ({
            product_id: saved.id,
            name: v.name,
            price_kobo: v.price_kobo,
            stock: v.stock,
            active: v.active,
          }))
        ),
      });
    }
    return (await getProductBySlug(saved.slug))!;
  }
  const db = readLocalDb();
  let productId: string;
  if (productData.id) {
    productId = productData.id;
    const idx = db.products.findIndex((p) => p.id === productId);
    if (idx === -1) throw new Error("Product not found");
    db.products[idx] = { ...db.products[idx], ...productData, updated_at: now };
    if (variants) {
      db.product_variants = db.product_variants.filter((v) => v.product_id !== productId);
    }
  } else {
    productId = crypto.randomUUID();
    db.products.push({
      ...productData,
      id: productId,
      created_at: now,
      updated_at: now,
    });
  }
  if (variants && variants.length > 0) {
    db.product_variants.push(
      ...variants.map((v) => ({
        ...v,
        id: crypto.randomUUID(),
        product_id: productId,
      }))
    );
  }
  writeLocalDb(db);
  return (await getProductBySlug(productData.slug))!;
}

export async function deleteProduct(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    await sbFetch(`products?id=eq.${id}`, { method: "DELETE" });
    return;
  }
  const db = readLocalDb();
  db.products = db.products.filter((p) => p.id !== id);
  db.product_variants = db.product_variants.filter((v) => v.product_id !== id);
  writeLocalDb(db);
}

export async function decrementStockForOrder(orderId: string): Promise<void> {
  const orders = await listOrders(true);
  const order = orders.find((o) => o.id === orderId);
  if (!order?.items) return;

  if (isSupabaseConfigured()) {
    for (const item of order.items) {
      if (item.variant_id) {
        const rows = await sbFetch<ProductVariantRecord[]>(
          `product_variants?id=eq.${item.variant_id}&select=*`
        );
        const v = rows[0];
        if (v && v.stock !== null) {
          await sbFetch(`product_variants?id=eq.${v.id}`, {
            method: "PATCH",
            body: JSON.stringify({ stock: Math.max(0, v.stock - item.quantity) }),
          });
        }
      } else if (item.product_id) {
        const rows = await sbFetch<ProductRecord[]>(
          `products?id=eq.${item.product_id}&select=*`
        );
        const p = rows[0];
        if (p && p.stock !== null) {
          await sbFetch(`products?id=eq.${p.id}`, {
            method: "PATCH",
            body: JSON.stringify({ stock: Math.max(0, p.stock - item.quantity) }),
          });
        }
      }
    }
    return;
  }

  const db = readLocalDb();
  for (const item of order.items) {
    if (item.variant_id) {
      const v = db.product_variants.find((x) => x.id === item.variant_id);
      if (v && v.stock !== null) v.stock = Math.max(0, v.stock - item.quantity);
    } else if (item.product_id) {
      const p = db.products.find((x) => x.id === item.product_id);
      if (p && p.stock !== null) p.stock = Math.max(0, p.stock - item.quantity);
    }
  }
  writeLocalDb(db);
}

export async function listOrders(withRelations = true): Promise<OrderRecord[]> {
  if (isSupabaseConfigured()) {
    const orders = await sbFetch<OrderRecord[]>("orders?select=*&order=created_at.desc");
    if (!withRelations || orders.length === 0) return orders;
    const [items, customers] = await Promise.all([
      sbFetch<OrderItemSnapshot[]>("order_items?select=*"),
      sbFetch<CustomerRecord[]>("customers?select=*"),
    ]);
    return orders.map((o) => ({
      ...o,
      items: items.filter((i) => i.order_id === o.id),
      customer: customers.find((c) => c.id === o.customer_id),
    }));
  }
  const db = readLocalDb();
  return db.orders
    .slice()
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((o) =>
      withRelations
        ? {
            ...o,
            items: db.order_items.filter((i) => i.order_id === o.id),
            customer: db.customers.find((c) => c.id === o.customer_id),
          }
        : o
    );
}

export async function getOrderByReference(reference: string): Promise<OrderRecord | null> {
  const all = await listOrders(true);
  return all.find((o) => o.reference.toUpperCase() === reference.toUpperCase()) ?? null;
}

export async function createOrderRecord(
  order: Omit<OrderRecord, "id" | "created_at" | "updated_at" | "items" | "customer">,
  items: Array<Omit<OrderItemSnapshot, "id" | "order_id">>
): Promise<OrderRecord> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const rows = await sbFetch<OrderRecord[]>("orders", {
      method: "POST",
      body: JSON.stringify([order]),
    });
    const created = rows[0];
    if (items.length > 0) {
      await sbFetch("order_items", {
        method: "POST",
        body: JSON.stringify(items.map((i) => ({ ...i, order_id: created.id }))),
      });
    }
    return (await getOrderByReference(created.reference))!;
  }
  const db = readLocalDb();
  const created: OrderRecord = {
    ...order,
    id: crypto.randomUUID(),
    created_at: now,
    updated_at: now,
  };
  db.orders.push(created);
  db.order_items.push(
    ...items.map((i) => ({ ...i, id: crypto.randomUUID(), order_id: created.id }))
  );
  writeLocalDb(db);
  return (await getOrderByReference(created.reference))!;
}

export async function updateOrder(
  id: string,
  patch: Partial<Omit<OrderRecord, "id" | "items" | "customer">>
): Promise<OrderRecord> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const rows = await sbFetch<OrderRecord[]>(`orders?id=eq.${id}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
    return (await getOrderByReference(rows[0].reference))!;
  }
  const db = readLocalDb();
  const idx = db.orders.findIndex((o) => o.id === id);
  if (idx === -1) throw new Error("Order not found");
  db.orders[idx] = { ...db.orders[idx], ...patch, updated_at: now };
  writeLocalDb(db);
  return (await getOrderByReference(db.orders[idx].reference))!;
}

/* ==================== PAYMENTS & WEBHOOK EVENTS ==================== */
export async function createPaymentRecord(
  input: Omit<PaymentRecord, "id" | "created_at" | "updated_at">
): Promise<PaymentRecord> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const rows = await sbFetch<PaymentRecord[]>("payments", {
      method: "POST",
      body: JSON.stringify([input]),
    });
    return rows[0];
  }
  const db = readLocalDb();
  const record: PaymentRecord = {
    ...input,
    id: crypto.randomUUID(),
    created_at: now,
    updated_at: now,
  };
  db.payments.push(record);
  writeLocalDb(db);
  return record;
}

export async function listPayments(): Promise<PaymentRecord[]> {
  if (isSupabaseConfigured()) {
    return sbFetch<PaymentRecord[]>("payments?select=*&order=created_at.desc");
  }
  return readLocalDb()
    .payments.slice()
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function updatePayment(
  id: string,
  patch: Partial<Omit<PaymentRecord, "id">>
): Promise<PaymentRecord> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const rows = await sbFetch<PaymentRecord[]>(`payments?id=eq.${id}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    });
    return rows[0];
  }
  const db = readLocalDb();
  const idx = db.payments.findIndex((p) => p.id === id);
  if (idx === -1) throw new Error("Payment not found");
  db.payments[idx] = { ...db.payments[idx], ...patch, updated_at: now };
  writeLocalDb(db);
  return db.payments[idx];
}

export async function hasWebhookEvent(eventId: string): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const rows = await sbFetch<WebhookEventRecord[]>(
      `webhook_events?event_id=eq.${encodeURIComponent(eventId)}&select=id`
    );
    return rows.length > 0;
  }
  return readLocalDb().webhook_events.some((e) => e.event_id === eventId);
}

export async function recordWebhookEvent(
  input: Omit<WebhookEventRecord, "id" | "processed_at">
): Promise<void> {
  if (isSupabaseConfigured()) {
    await sbFetch("webhook_events", {
      method: "POST",
      body: JSON.stringify([input]),
    });
    return;
  }
  const db = readLocalDb();
  db.webhook_events.push({
    ...input,
    id: crypto.randomUUID(),
    processed_at: new Date().toISOString(),
  });
  writeLocalDb(db);
}

/* ==================== CAFE MENU ==================== */
export async function getCafeMenu(onlyAvailable = false): Promise<{
  categories: CafeCategoryRecord[];
  items: CafeItemRecord[];
}> {
  if (isSupabaseConfigured()) {
    const [categories, items] = await Promise.all([
      sbFetch<CafeCategoryRecord[]>("cafe_categories?select=*&order=sort_order.asc,name.asc"),
      sbFetch<CafeItemRecord[]>(
        `cafe_items?select=*${onlyAvailable ? "&available=eq.true" : ""}&order=sort_order.asc,name.asc`
      ),
    ]);
    return { categories, items };
  }
  const db = readLocalDb();
  return {
    categories: db.cafe_categories.slice().sort((a, b) => a.sort_order - b.sort_order),
    items: db.cafe_items
      .filter((i) => (onlyAvailable ? i.available : true))
      .sort((a, b) => a.sort_order - b.sort_order),
  };
}

export async function saveCafeCategory(
  input: Omit<CafeCategoryRecord, "id"> & { id?: string }
): Promise<CafeCategoryRecord> {
  if (isSupabaseConfigured()) {
    if (input.id) {
      const { id, ...rest } = input;
      const rows = await sbFetch<CafeCategoryRecord[]>(`cafe_categories?id=eq.${id}`, {
        method: "PATCH",
        body: JSON.stringify(rest),
      });
      return rows[0];
    }
    const rows = await sbFetch<CafeCategoryRecord[]>("cafe_categories", {
      method: "POST",
      body: JSON.stringify([input]),
    });
    return rows[0];
  }
  const db = readLocalDb();
  if (input.id) {
    const idx = db.cafe_categories.findIndex((c) => c.id === input.id);
    if (idx === -1) throw new Error("Category not found");
    db.cafe_categories[idx] = { ...db.cafe_categories[idx], ...input };
    writeLocalDb(db);
    return db.cafe_categories[idx];
  }
  const record: CafeCategoryRecord = { ...input, id: crypto.randomUUID() };
  db.cafe_categories.push(record);
  writeLocalDb(db);
  return record;
}

export async function deleteCafeCategory(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    await sbFetch(`cafe_categories?id=eq.${id}`, { method: "DELETE" });
    return;
  }
  const db = readLocalDb();
  db.cafe_categories = db.cafe_categories.filter((c) => c.id !== id);
  db.cafe_items = db.cafe_items.filter((i) => i.category_id !== id);
  writeLocalDb(db);
}

export async function saveCafeItem(
  input: Omit<CafeItemRecord, "id"> & { id?: string }
): Promise<CafeItemRecord> {
  if (isSupabaseConfigured()) {
    if (input.id) {
      const { id, ...rest } = input;
      const rows = await sbFetch<CafeItemRecord[]>(`cafe_items?id=eq.${id}`, {
        method: "PATCH",
        body: JSON.stringify(rest),
      });
      return rows[0];
    }
    const rows = await sbFetch<CafeItemRecord[]>("cafe_items", {
      method: "POST",
      body: JSON.stringify([input]),
    });
    return rows[0];
  }
  const db = readLocalDb();
  if (input.id) {
    const idx = db.cafe_items.findIndex((i) => i.id === input.id);
    if (idx === -1) throw new Error("Item not found");
    db.cafe_items[idx] = { ...db.cafe_items[idx], ...input };
    writeLocalDb(db);
    return db.cafe_items[idx];
  }
  const record: CafeItemRecord = { ...input, id: crypto.randomUUID() };
  db.cafe_items.push(record);
  writeLocalDb(db);
  return record;
}

export async function deleteCafeItem(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    await sbFetch(`cafe_items?id=eq.${id}`, { method: "DELETE" });
    return;
  }
  const db = readLocalDb();
  db.cafe_items = db.cafe_items.filter((i) => i.id !== id);
  writeLocalDb(db);
}

/* ==================== NEWSLETTER ==================== */
export async function listSubscribers(): Promise<NewsletterSubscriberRecord[]> {
  if (isSupabaseConfigured()) {
    return sbFetch<NewsletterSubscriberRecord[]>(
      "newsletter_subscribers?select=*&order=consent_at.desc"
    );
  }
  return readLocalDb()
    .newsletter_subscribers.slice()
    .sort((a, b) => b.consent_at.localeCompare(a.consent_at));
}

export async function addSubscriber(
  email: string,
  source = "website"
): Promise<{ alreadySubscribed: boolean; record: NewsletterSubscriberRecord }> {
  const normalized = email.trim().toLowerCase();
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const existing = await sbFetch<NewsletterSubscriberRecord[]>(
      `newsletter_subscribers?email=eq.${encodeURIComponent(normalized)}&select=*`
    );
    if (existing[0]) {
      return { alreadySubscribed: true, record: existing[0] };
    }
    const rows = await sbFetch<NewsletterSubscriberRecord[]>("newsletter_subscribers", {
      method: "POST",
      body: JSON.stringify([
        { email: normalized, source, status: "subscribed", consent_at: now },
      ]),
    });
    return { alreadySubscribed: false, record: rows[0] };
  }
  const db = readLocalDb();
  const existing = db.newsletter_subscribers.find((s) => s.email === normalized);
  if (existing) {
    return { alreadySubscribed: true, record: existing };
  }
  const record: NewsletterSubscriberRecord = {
    id: crypto.randomUUID(),
    email: normalized,
    source,
    status: "subscribed",
    consent_at: now,
    unsubscribed_at: null,
  };
  db.newsletter_subscribers.push(record);
  writeLocalDb(db);
  return { alreadySubscribed: false, record };
}

export async function deleteSubscriber(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    await sbFetch(`newsletter_subscribers?id=eq.${id}`, { method: "DELETE" });
    return;
  }
  const db = readLocalDb();
  db.newsletter_subscribers = db.newsletter_subscribers.filter((s) => s.id !== id);
  writeLocalDb(db);
}

/* ==================== CONTACT MESSAGES ==================== */
export async function listContactMessages(): Promise<ContactMessageRecord[]> {
  if (isSupabaseConfigured()) {
    return sbFetch<ContactMessageRecord[]>(
      "contact_messages?select=*&order=created_at.desc"
    );
  }
  return readLocalDb()
    .contact_messages.slice()
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function createContactMessage(input: {
  name: string;
  contact: string;
  topic: string;
  message: string;
}): Promise<ContactMessageRecord> {
  if (isSupabaseConfigured()) {
    const rows = await sbFetch<ContactMessageRecord[]>("contact_messages", {
      method: "POST",
      body: JSON.stringify([input]),
    });
    return rows[0];
  }
  const db = readLocalDb();
  const record: ContactMessageRecord = {
    ...input,
    id: crypto.randomUUID(),
    read: false,
    created_at: new Date().toISOString(),
  };
  db.contact_messages.push(record);
  writeLocalDb(db);
  return record;
}

export async function markMessageRead(id: string, read = true): Promise<void> {
  if (isSupabaseConfigured()) {
    await sbFetch(`contact_messages?id=eq.${id}`, {
      method: "PATCH",
      body: JSON.stringify({ read }),
    });
    return;
  }
  const db = readLocalDb();
  const msg = db.contact_messages.find((m) => m.id === id);
  if (msg) {
    msg.read = read;
    writeLocalDb(db);
  }
}

/* ==================== DISCOUNT CODES ==================== */
export async function listDiscountCodes(): Promise<DiscountCodeRecord[]> {
  if (isSupabaseConfigured()) {
    return sbFetch<DiscountCodeRecord[]>(
      "discount_codes?select=*&order=created_at.desc"
    );
  }
  const db = readLocalDb();
  return (db.discount_codes || []).slice().sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function findActiveDiscountCode(rawCode: string): Promise<DiscountCodeRecord | null> {
  const code = rawCode.trim().toUpperCase();
  if (!code) return null;
  const all = await listDiscountCodes();
  const found = all.find((d) => d.code.toUpperCase() === code && d.active);
  if (!found) return null;
  if (found.max_uses !== null && found.uses >= found.max_uses) return null;
  return found;
}

export async function saveDiscountCode(
  input: Omit<DiscountCodeRecord, "id" | "created_at" | "uses"> & { id?: string; uses?: number }
): Promise<DiscountCodeRecord> {
  const code = input.code.trim().toUpperCase();
  if (isSupabaseConfigured()) {
    if (input.id) {
      const { id, ...rest } = input;
      const rows = await sbFetch<DiscountCodeRecord[]>(`discount_codes?id=eq.${id}`, {
        method: "PATCH",
        body: JSON.stringify({ ...rest, code }),
      });
      return rows[0];
    }
    const rows = await sbFetch<DiscountCodeRecord[]>("discount_codes", {
      method: "POST",
      body: JSON.stringify([{ ...input, code, uses: 0 }]),
    });
    return rows[0];
  }
  const db = readLocalDb();
  if (!db.discount_codes) db.discount_codes = [];
  if (input.id) {
    const idx = db.discount_codes.findIndex((d) => d.id === input.id);
    if (idx === -1) throw new Error("Discount code not found");
    db.discount_codes[idx] = { ...db.discount_codes[idx], ...input, code };
    writeLocalDb(db);
    return db.discount_codes[idx];
  }
  const record: DiscountCodeRecord = {
    id: crypto.randomUUID(),
    code,
    type: input.type,
    value: input.value,
    active: input.active,
    max_uses: input.max_uses,
    uses: 0,
    created_at: new Date().toISOString(),
  };
  db.discount_codes.push(record);
  writeLocalDb(db);
  return record;
}

export async function incrementDiscountUse(code: string): Promise<void> {
  const norm = code.trim().toUpperCase();
  if (isSupabaseConfigured()) {
    const rows = await sbFetch<DiscountCodeRecord[]>(
      `discount_codes?code=eq.${encodeURIComponent(norm)}&select=*`
    );
    const d = rows[0];
    if (d) {
      await sbFetch(`discount_codes?id=eq.${d.id}`, {
        method: "PATCH",
        body: JSON.stringify({ uses: d.uses + 1 }),
      });
    }
    return;
  }
  const db = readLocalDb();
  const d = (db.discount_codes || []).find((x) => x.code.toUpperCase() === norm);
  if (d) {
    d.uses += 1;
    writeLocalDb(db);
  }
}

export async function deleteDiscountCode(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    await sbFetch(`discount_codes?id=eq.${id}`, { method: "DELETE" });
    return;
  }
  const db = readLocalDb();
  db.discount_codes = (db.discount_codes || []).filter((d) => d.id !== id);
  writeLocalDb(db);
}
