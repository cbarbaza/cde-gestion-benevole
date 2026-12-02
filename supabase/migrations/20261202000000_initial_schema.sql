-- Initial schema, aligned with production (verified with `supabase db dump`).
-- RLS is open by design: anyone with the app link can read, sign up and cancel.

create table public.extra_shifts (
  id text primary key,
  date date not null,
  label text not null,
  created_at timestamptz default now()
);

create table public.signups (
  id uuid primary key default gen_random_uuid(),
  -- A recurring shift is never stored: its id is its date (YYYY-MM-DD), hence no foreign key.
  shift_id text not null,
  prenom text not null,
  premiere boolean not null default false,
  created_at timestamptz default now(),
  avec_enfant boolean not null default false
);

alter table public.extra_shifts enable row level security;
alter table public.signups enable row level security;

create policy "public read extra_shifts" on public.extra_shifts for select using (true);
create policy "public write extra_shifts" on public.extra_shifts for insert with check (true);
create policy "public delete extra_shifts" on public.extra_shifts for delete using (true);

create policy "public read signups" on public.signups for select using (true);
create policy "public write signups" on public.signups for insert with check (true);
create policy "public delete signups" on public.signups for delete using (true);
