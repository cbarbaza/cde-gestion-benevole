-- A hand-added shift can block volunteer signups (card shown in blue, no signup button).
alter table public.extra_shifts add column signups_blocked boolean not null default false;
