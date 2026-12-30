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

export type OverviewPayload = {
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

export const ADMIN_TABS = [
  "Overview",
  "Bookings",
  "Payments",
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

export type AdminTab = (typeof ADMIN_TABS)[number];

export type TabProps = {
  data: OverviewPayload;
  refresh: () => Promise<void>;
  showToast: (msg: string) => void;
};

export function statusBadgeClass(status: string): string {
  switch (status) {
    case "confirmed":
    case "paid":
    case "succeeded":
    case "completed":
    case "fulfilled":
      return "border-brand/25 bg-cream-alt text-brand";
    case "pending_payment":
    case "pending_approval":
    case "pending":
      return "border-border bg-cream text-ink";
    case "cancelled":
    case "expired":
    case "failed":
    case "abandoned":
    case "no_show":
    case "refunded":
      return "border-border bg-white text-ink-soft";
    default:
      return "border-border bg-cream text-ink-soft";
  }
}
