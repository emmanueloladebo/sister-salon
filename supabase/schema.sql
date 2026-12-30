-- The Salon Sisters NG — Supabase / Postgres Schema (PRD 2)
-- All timestamps stored in UTC; business logic runs in Africa/Lagos (UTC+1).
-- All money stored in integer kobo (1 NGN = 100 kobo).

create extension if not exists "pgcrypto";
create extension if not exists "btree_gist";

-- Helper to auto-update updated_at
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- 1. Settings (key/value jsonb)
create table if not exists settings (
  key text primary key,
  value jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Services
create table if not exists services (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category text not null,
  description text not null default '',
  duration_minutes integer not null check (duration_minutes > 0),
  price_kobo integer check (price_kobo is null or price_kobo >= 0),
  deposit_type text not null default 'default' check (deposit_type in ('default', 'percent', 'fixed', 'none', 'full')),
  deposit_value integer not null default 0,
  buffer_minutes integer check (buffer_minutes is null or buffer_minutes >= 0),
  image_url text,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Staff
create table if not exists staff (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  role text not null default '',
  bio text not null default '',
  photo_url text,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists staff_services (
  staff_id uuid not null references staff(id) on delete cascade,
  service_id uuid not null references services(id) on delete cascade,
  primary key (staff_id, service_id)
);

-- weekday: 0 = Sunday .. 6 = Saturday; times in HH:MM Africa/Lagos
create table if not exists staff_schedules (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null references staff(id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6),
  start_time text not null,
  end_time text not null,
  break_start text,
  break_end text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (staff_id, weekday)
);

-- staff_id null => whole salon
create table if not exists schedule_exceptions (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid references staff(id) on delete cascade,
  date date not null,
  type text not null check (type in ('closed', 'special_hours', 'blocked')),
  start_time text,
  end_time text,
  reason text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Customers (matched by normalised WhatsApp number, no login required)
create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  whatsapp text not null unique,
  email text,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Bookings
create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  customer_id uuid not null references customers(id),
  staff_id uuid not null references staff(id),
  status text not null check (status in (
    'pending_payment', 'pending_approval', 'confirmed',
    'completed', 'cancelled', 'no_show', 'expired'
  )),
  start_at timestamptz not null,
  end_at timestamptz not null,
  buffer_minutes integer not null default 10,
  blocked_until timestamptz not null,
  total_kobo integer not null default 0,
  discount_code text,
  discount_kobo integer not null default 0,
  processing_fee_kobo integer not null default 0,
  deposit_due_kobo integer not null default 0,
  amount_paid_kobo integer not null default 0,
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'deposit_paid', 'paid', 'refunded', 'pay_at_salon')),
  source text not null default 'website' check (source in ('website', 'admin', 'walk_in')),
  client_notes text not null default '',
  admin_notes text not null default '',
  manage_token_hash text not null,
  hold_expires_at timestamptz,
  cancelled_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_at > start_at)
);

-- Ensure blocked_until exists if bookings table was created by an earlier run
alter table bookings
  add column if not exists blocked_until timestamptz;

-- Keep blocked_until synced with end_at + buffer_minutes so GiST exclusion is IMMUTABLE
create or replace function set_booking_blocked_until()
returns trigger as $$
begin
  new.blocked_until := new.end_at + (coalesce(new.buffer_minutes, 0) * interval '1 minute');
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_bookings_blocked_until on bookings;
create trigger trg_bookings_blocked_until
  before insert or update of end_at, buffer_minutes on bookings
  for each row execute function set_booking_blocked_until();

-- Transactional double-booking guard at the database level
-- Prevents overlapping active bookings (including buffer) for the same staff member.
alter table bookings
  drop constraint if exists bookings_no_overlap;

alter table bookings
  add constraint bookings_no_overlap
  exclude using gist (
    staff_id with =,
    tstzrange(start_at, blocked_until, '[)') with &&
  )
  where (status in ('pending_payment', 'pending_approval', 'confirmed'));

create table if not exists booking_services (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  service_id uuid references services(id) on delete set null,
  name_snapshot text not null,
  duration_snapshot integer not null,
  price_snapshot_kobo integer,
  people_snapshot integer not null default 1
);

-- 6. Products & Orders
create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  category text not null default 'Extensions',
  description text not null default '',
  price_kobo integer not null check (price_kobo >= 0),
  image_urls text[] not null default '{}',
  active boolean not null default true,
  stock integer check (stock is null or stock >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  name text not null,
  price_kobo integer not null check (price_kobo >= 0),
  stock integer check (stock is null or stock >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  customer_id uuid not null references customers(id),
  status text not null default 'pending_payment' check (status in (
    'pending_payment', 'paid', 'fulfilled', 'cancelled', 'refunded'
  )),
  fulfilment text not null default 'pickup' check (fulfilment in ('pickup', 'delivery')),
  delivery_address text not null default '',
  delivery_fee_kobo integer not null default 0,
  total_kobo integer not null default 0,
  amount_paid_kobo integer not null default 0,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  variant_id uuid references product_variants(id) on delete set null,
  name_snapshot text not null,
  unit_price_kobo integer not null,
  quantity integer not null check (quantity > 0)
);

-- 7. Payments & Webhook Dedupe
create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references bookings(id) on delete set null,
  order_id uuid references orders(id) on delete set null,
  provider text not null default 'bachs',
  provider_checkout_id text,
  provider_payment_id text,
  amount_kobo integer not null,
  currency text not null default 'NGN',
  status text not null default 'pending' check (status in ('pending', 'succeeded', 'failed', 'abandoned', 'refunded')),
  raw_event_ids text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  event_id text not null unique,
  type text not null,
  payload jsonb not null,
  processed_at timestamptz not null default now()
);

-- 8. Cafe Menu (admin-managed, display only)
create table if not exists cafe_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists cafe_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references cafe_categories(id) on delete cascade,
  name text not null,
  description text not null default '',
  price_kobo integer check (price_kobo is null or price_kobo >= 0),
  available boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 9. Newsletter & Contact
create table if not exists newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  source text not null default 'website',
  status text not null default 'subscribed' check (status in ('subscribed', 'unsubscribed')),
  consent_at timestamptz not null default now(),
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact text not null,
  topic text not null default 'General question',
  message text not null,
  read boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 10. Discount codes (managed in /admin)
create table if not exists discount_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  type text not null check (type in ('percent', 'fixed')),
  value integer not null check (value > 0),
  active boolean not null default true,
  max_uses integer,
  uses integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_bookings_staff_start on bookings(staff_id, start_at);
create index if not exists idx_bookings_status on bookings(status);
create index if not exists idx_schedule_exceptions_date on schedule_exceptions(date);
create index if not exists idx_orders_status on orders(status);
create index if not exists idx_payments_checkout on payments(provider_checkout_id);

-- Row Level Security
alter table settings enable row level security;
alter table services enable row level security;
alter table staff enable row level security;
alter table staff_services enable row level security;
alter table staff_schedules enable row level security;
alter table schedule_exceptions enable row level security;
alter table customers enable row level security;
alter table bookings enable row level security;
alter table booking_services enable row level security;
alter table products enable row level security;
alter table product_variants enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table payments enable row level security;
alter table webhook_events enable row level security;
alter table cafe_categories enable row level security;
alter table cafe_items enable row level security;
alter table newsletter_subscribers enable row level security;
alter table contact_messages enable row level security;
alter table discount_codes enable row level security;

-- Public read-only policies for catalogue data; all writes go through server routes using service_role key
drop policy if exists "Public read settings" on settings;
create policy "Public read settings" on settings for select using (true);
drop policy if exists "Public read active services" on services;
create policy "Public read active services" on services for select using (active = true);
drop policy if exists "Public read active staff" on staff;
create policy "Public read active staff" on staff for select using (active = true);
drop policy if exists "Public read active products" on products;
create policy "Public read active products" on products for select using (active = true);
drop policy if exists "Public read active variants" on product_variants;
create policy "Public read active variants" on product_variants for select using (active = true);
drop policy if exists "Public read cafe categories" on cafe_categories;
create policy "Public read cafe categories" on cafe_categories for select using (true);
drop policy if exists "Public read available cafe items" on cafe_items;
create policy "Public read available cafe items" on cafe_items for select using (available = true);

-- Ensure service_role has full access to all tables in public schema
grant usage on schema public to service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant all privileges on all functions in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;

-- Allow anon read-only access to public catalogue tables (RLS still filters active/available)
grant usage on schema public to anon;
grant select on public.settings, public.services, public.staff, public.products, public.product_variants, public.cafe_categories, public.cafe_items to anon;
