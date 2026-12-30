-- Run this once in the Supabase SQL Editor to store newsletter drafts and sent campaigns.

create table if not exists newsletter_campaigns (
  id uuid primary key default gen_random_uuid(),
  subject text not null,
  preheader text not null default '',
  body text not null default '',
  cta_label text not null default 'Book an appointment',
  cta_url text not null default 'https://sister-salon.vercel.app/book',
  style text not null default 'editorial',
  segment_id text,
  segment_name text,
  status text not null default 'draft' check (status in ('draft', 'sent')),
  recipient_count integer not null default 0,
  resend_broadcast_id text,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table newsletter_campaigns enable row level security;

grant select, insert, update, delete on table public.newsletter_campaigns to service_role;
