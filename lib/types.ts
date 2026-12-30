export type DayHours = {
  open: string; // HH:MM Africa/Lagos
  close: string; // HH:MM Africa/Lagos
  closed: boolean;
};

export type DepositMode = "percent" | "fixed" | "full" | "none";

export type SiteSettings = {
  businessName: string;
  brandLine: string;
  address: string;
  mapQuery: string;
  whatsapp: string;
  whatsappLink: string;
  instagramHandle: string;
  instagramUrl: string;
  cafeDriveMenuUrl: string;
  kindlyBookUrl: string;
  open24Hours: boolean;
  walkInHours: string;
  cafeHours: string;
  openingHours: Record<string, DayHours>; // "0" (Sun) .. "6" (Sat)
  bookingWindowDays: number;
  minNoticeMinutes: number;
  slotStepMinutes: number;
  defaultBufferMinutes: number;
  depositMode: DepositMode;
  depositPercent: number;
  depositFixedKobo: number;
  payAtSalonEnabled: boolean;
  processingFeePercent: number; // passed to customer on online payment (e.g. Bachs fee)
  processingFeeFlatKobo: number; // optional flat fee in kobo
  cancelWindowHours: number;
  cancellationPolicyText: string;
  deliveryEnabled: boolean;
  deliveryFeeKobo: number;
  announcementText: string;
  emailDisplay: string;
};

export type ServiceDepositType = "default" | "percent" | "fixed" | "none" | "full";

export type ServiceRecord = {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  duration_minutes: number;
  price_kobo: number | null;
  deposit_type: ServiceDepositType;
  deposit_value: number;
  buffer_minutes: number | null;
  image_url: string | null;
  active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type StaffRecord = {
  id: string;
  slug: string;
  name: string;
  role: string;
  bio: string;
  photo_url: string | null;
  active: boolean;
  sort_order: number;
  service_ids: string[];
  created_at: string;
  updated_at: string;
};

export type StaffScheduleRecord = {
  id: string;
  staff_id: string;
  weekday: number; // 0=Sun..6=Sat
  start_time: string;
  end_time: string;
  break_start: string | null;
  break_end: string | null;
};

export type ScheduleExceptionRecord = {
  id: string;
  staff_id: string | null; // null = whole salon
  date: string; // YYYY-MM-DD
  type: "closed" | "special_hours" | "blocked";
  start_time: string | null;
  end_time: string | null;
  reason: string;
  created_at: string;
};

export type CustomerRecord = {
  id: string;
  name: string;
  whatsapp: string;
  email: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
};

export type BookingStatus =
  | "pending_payment"
  | "pending_approval"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "no_show"
  | "expired";

export type PaymentStatus =
  | "unpaid"
  | "deposit_paid"
  | "paid"
  | "refunded"
  | "pay_at_salon";

export type BookingServiceSnapshot = {
  id: string;
  booking_id: string;
  service_id: string | null;
  name_snapshot: string;
  duration_snapshot: number;
  price_snapshot_kobo: number | null;
  people_snapshot?: number;
};

export type BookingRecord = {
  id: string;
  reference: string;
  customer_id: string;
  staff_id: string;
  status: BookingStatus;
  start_at: string; // ISO UTC
  end_at: string; // ISO UTC
  buffer_minutes: number;
  total_kobo: number;
  discount_code?: string | null;
  discount_kobo?: number;
  processing_fee_kobo?: number;
  deposit_due_kobo: number;
  amount_paid_kobo: number;
  payment_status: PaymentStatus;
  source: "website" | "admin" | "walk_in";
  client_notes: string;
  admin_notes: string;
  manage_token_hash: string;
  hold_expires_at: string | null;
  cancelled_reason: string | null;
  created_at: string;
  updated_at: string;
  services?: BookingServiceSnapshot[];
  customer?: CustomerRecord;
  staff?: Pick<StaffRecord, "id" | "name" | "role">;
};

export type ProductVariantRecord = {
  id: string;
  product_id: string;
  name: string;
  price_kobo: number;
  stock: number | null;
  active: boolean;
};

export type ProductRecord = {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  price_kobo: number;
  image_urls: string[];
  active: boolean;
  stock: number | null;
  variants?: ProductVariantRecord[];
  created_at: string;
  updated_at: string;
};

export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "fulfilled"
  | "cancelled"
  | "refunded";

export type OrderItemSnapshot = {
  id: string;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  name_snapshot: string;
  unit_price_kobo: number;
  quantity: number;
};

export type OrderRecord = {
  id: string;
  reference: string;
  customer_id: string;
  status: OrderStatus;
  fulfilment: "pickup" | "delivery";
  delivery_address: string;
  delivery_fee_kobo: number;
  total_kobo: number;
  amount_paid_kobo: number;
  notes: string;
  items?: OrderItemSnapshot[];
  customer?: CustomerRecord;
  created_at: string;
  updated_at: string;
};

export type PaymentRecord = {
  id: string;
  booking_id: string | null;
  order_id: string | null;
  provider: "bachs";
  provider_checkout_id: string | null;
  provider_payment_id: string | null;
  amount_kobo: number;
  currency: string;
  status: "pending" | "succeeded" | "failed" | "abandoned" | "refunded";
  raw_event_ids: string[];
  created_at: string;
  updated_at: string;
};

export type WebhookEventRecord = {
  id: string;
  provider: string;
  event_id: string;
  type: string;
  payload: unknown;
  processed_at: string;
};

export type CafeCategoryRecord = {
  id: string;
  name: string;
  sort_order: number;
};

export type CafeItemRecord = {
  id: string;
  category_id: string;
  name: string;
  description: string;
  price_kobo: number | null;
  available: boolean;
  sort_order: number;
};

export type NewsletterSubscriberRecord = {
  id: string;
  email: string;
  source: string;
  status: "subscribed" | "unsubscribed";
  consent_at: string;
  unsubscribed_at: string | null;
};

export type ContactMessageRecord = {
  id: string;
  name: string;
  contact: string;
  topic: string;
  message: string;
  read: boolean;
  created_at: string;
};

export type DiscountCodeRecord = {
  id: string;
  code: string;
  type: "percent" | "fixed";
  value: number; // percent (1-100) or kobo for fixed
  active: boolean;
  max_uses: number | null;
  uses: number;
  created_at: string;
};
