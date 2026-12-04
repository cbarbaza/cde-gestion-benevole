-- New hosted projects no longer grant table privileges to the Data API roles by default.
-- RLS policies stay the real gate; these grants are idempotent on prod/local, which already have them.
grant select, insert, delete on public.extra_shifts, public.signups to anon, authenticated;
