-- Harmonized Home — leads schema
--
-- Run against a Supabase project in the EU (Frankfurt) region.
--
-- Access model: the website reads and writes these tables only from server
-- code using the service role key. RLS is enabled with NO policies, so the
-- anon and authenticated roles cannot touch them even if a key leaks into
-- the browser.
--
-- Forward compatibility: v2 will add real orders. `leads` is deliberately
-- the record of an *enquiry*, keyed by a uuid, so an `orders` table can
-- reference `leads.id` later without restructuring anything here.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------- leads
create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  locale text not null,
  full_name text not null,
  phone text not null,
  email text not null,
  products text[] not null default '{}',
  demo_for text check (demo_for in ('home','office','online')),
  contact_pref text check (contact_pref in ('phone','sms','whatsapp','email')),
  preferred_times text,
  message text,
  wants_monthly_info boolean not null default false,
  consent_given boolean not null,
  consent_text_version text not null,
  source_page text,
  utm jsonb,
  status text not null default 'new' check (status in ('new','contacted','demo_booked','won','lost')),
  notes text
);

comment on table leads is
  'Demo requests from the public site. Personal data: retained 24 months after the last contact, then deleted (see the privacy policy).';
comment on column leads.consent_text_version is
  'Version of the consent wording the person actually agreed to, so consent stays auditable when the wording changes.';
comment on column leads.products is
  'Product slugs from content/products.ts. Free-form text, not a foreign key, so renaming a product cannot destroy a historical lead.';

-- Admin lists leads newest first and filters by status.
create index if not exists leads_created_at_idx on leads (created_at desc);
create index if not exists leads_status_idx on leads (status);

alter table leads enable row level security;
-- Intentionally no policies: service role only.

-- ------------------------------------------------------ lead_submissions
-- Rate limiting. Stores a SALTED HASH of the submitting IP and nothing else,
-- so it can count submissions per connection without holding an identifier.
create table if not exists lead_submissions (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  ip_hash text not null
);

comment on table lead_submissions is
  'Rate-limit counters. ip_hash is a salted SHA-256 of the client IP; the raw IP is never stored. Rows older than 24h carry no value and can be deleted.';

create index if not exists lead_submissions_lookup_idx
  on lead_submissions (ip_hash, created_at desc);

alter table lead_submissions enable row level security;
-- Intentionally no policies: service role only.

-- --------------------------------------------------------------- cleanup
-- Housekeeping helpers. Call these from a scheduled job (Supabase cron) or
-- run them by hand; see LAUNCH_CHECKLIST.md.

create or replace function prune_lead_submissions()
returns void
language sql
as $$
  delete from lead_submissions where created_at < now() - interval '24 hours';
$$;

create or replace function prune_inactive_leads()
returns void
language sql
as $$
  -- Retention: 24 months of inactivity, as stated in the privacy policy.
  delete from leads where created_at < now() - interval '24 months';
$$;
