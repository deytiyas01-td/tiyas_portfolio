-- TIYAS LAB — Permanent Cloud Database Schema (Supabase Postgres)
-- Run this once in your Supabase SQL Editor to store all visitors and
-- contact form submissions permanently across all devices and deployments.

create table if not exists public.tiyas_lab_visitors (
  id uuid primary key default gen_random_uuid(),
  entry_type text not null default 'visit' check (entry_type in ('visit', 'message')),
  full_name text not null,
  email text not null default '—',
  country_code text not null default '—',
  phone text not null default '—',
  designation text not null default 'Lab Explorer',
  message text not null default 'Visited TIYAS LAB (no message sent)',
  created_at timestamptz not null default now(),
  visit_date text not null,
  visit_time text not null,
  device_category text not null default 'Unknown',
  browser text not null default 'Unknown',
  operating_system text not null default 'Unknown',
  device_model text not null default 'Not disclosed by browser',
  submission_source text not null default 'name-gate-visit',
  whatsapp_delivery_note text not null default 'No message submitted.'
);

-- Enable Row Level Security: only the server-side service role key can read/write/delete
alter table public.tiyas_lab_visitors enable row level security;

create policy "Deny public access to visitor records"
  on public.tiyas_lab_visitors
  for all
  using (false)
  with check (false);
