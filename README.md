# Permanences — Volunteer Shift Sign-up App
 
A single-file, mobile-first web app for managing volunteer sign-ups for recurring shifts ("permanences"). No build step, no framework — one `permanences.html` file, backed by a free Supabase database.
 
## Features
 
- **Auto-generated shifts**: Wednesday and Saturday mornings are generated automatically, indefinitely into the future (no hardcoded end date).
- **Manual shifts**: add a one-off shift on any date via "＋ Ajouter une date" (date + custom label).
- **Sign-up form**: volunteers sign up with just a first name and a checkbox marking it as their first-ever shift.
- **Status at a glance** (color-coded):
  - 🟢 **Ouverture validée** (validated) — 2+ volunteers signed up, **including at least one non-novice**. Two novices signing up together does not validate the shift.
  - 🟠 **Non validée** (not validated) — 0 or 1 volunteer, or 2+ volunteers but all novices
  - 🌱 badge — marks a **novice** volunteer (checked via the "Je débute" / "I'm still learning" box at sign-up — also meant for someone who isn't strictly on their first-ever shift but still wants an experienced partner)
  - ⚠️ warning banner — shown when a shift has only novices, with no confirmed volunteer paired with them
- **Filters** (collapsed by default, combine with AND logic): Validée / Non validée / Novice.
- **Past shifts hidden by default**, with a toggle to reveal them.
- **"Voir plus"**: loads 5 further shifts into the future on each click — unlimited, no cap.
- **Copy link** button to quickly share the app URL.
- **Demo mode**: if the app can't reach Supabase (e.g. when previewed inside Claude, which blocks outgoing network calls), it automatically falls back to local example data with an orange banner, so the UI can still be tested visually. No setup needed for this — it's automatic.
- **No login for volunteers**: the app is fully public once deployed outside Claude — anyone with the link can view and sign up.
## How it works / tech stack
 
- Plain HTML + vanilla JavaScript, no build tools, no dependencies.
- Data is stored in [Supabase](https://supabase.com) (free tier), accessed directly from the browser via its REST API (PostgREST), using the public **publishable key** (safe to expose client-side because Row Level Security is enabled).
- Two tables:
  - `extra_shifts` — manually added shifts (id, date, label)
  - `signups` — volunteer sign-ups (id, shift_id, prenom, premiere)
- The recurring Wednesday/Saturday shifts are **not stored** — they're computed on the fly in JavaScript on every page load.
## Setup
 
### 1. Create a Supabase project
 
Create a free account and project at [supabase.com](https://supabase.com). You can put it in its own organization if you'd like to keep it separate from other projects — organizations can be created freely and projects can be transferred between them later from the project's General settings.
 
### 2. Create the tables
 
In Supabase, go to **SQL Editor → New query**, paste and run:
 
```sql
create table extra_shifts (
  id text primary key,
  date date not null,
  label text not null,
  created_at timestamptz default now()
);
 
create table signups (
  id uuid primary key default gen_random_uuid(),
  shift_id text not null,
  prenom text not null,
  premiere boolean not null default false,
  created_at timestamptz default now()
);
 
alter table extra_shifts enable row level security;
alter table signups enable row level security;
 
create policy "public read extra_shifts" on extra_shifts for select using (true);
create policy "public write extra_shifts" on extra_shifts for insert with check (true);
create policy "public delete extra_shifts" on extra_shifts for delete using (true);
 
create policy "public read signups" on signups for select using (true);
create policy "public write signups" on signups for insert with check (true);
create policy "public delete signups" on signups for delete using (true);
```
 
> These policies allow anyone with the app link to read/write. That's intentional — there's no real authentication layer here, just an open sign-up sheet. Don't put sensitive data in this database.
 
### 3. Get your API credentials
 
In Supabase: **Project Settings → API**.
- **Project URL** (top of the page, e.g. `https://xxxxxxxx.supabase.co`)
- **Publishable key** (under "Publishable and secret API keys" — this is the modern name for what used to be called the "anon key"). Never use the **secret key** here — it bypasses Row Level Security.
### 4. Configure the app
 
Open `permanences.html` and edit these two lines near the top of the `<script>` block:
 
```js
var SUPABASE_URL = "https://xxxxxxxx.supabase.co";
var SUPABASE_KEY = "sb_publishable_xxxxxxxxxxxxxxxxxxxxxxxx";
```
 
## Deployment
 
⚠️ **Important**: this app cannot be hosted on Claude (as a published artifact) and connect to Supabase at the same time. Claude's own environment blocks outgoing network calls to external services, so `fetch()` calls to Supabase always fail there — the app will silently show demo/mock data instead in that context. This isn't a bug; it's expected, and it's exactly what demo mode is for (visual testing only).
 
For a real, working deployment, host the file outside Claude:
 
### Netlify (recommended, free, no code)
 
1. Download `permanences.html`.
2. Go to [app.netlify.com/drop](https://app.netlify.com/drop) and drag the file in. This works without creating an account, and gives you an instant public URL like `https://random-name.netlify.app`.
3. To keep the same URL for future updates, claim the site: create a free Netlify account when prompted after the first deploy.
4. **To update the app later**: log into [app.netlify.com](https://app.netlify.com), open the site, go to the **Deploys** tab, and drag the updated `permanences.html` into the drop zone there. It redeploys to the same URL in seconds.
Any other static host (GitHub Pages, Vercel, Cloudflare Pages, your own server, etc.) works the same way — it's a single static HTML file.
 
## Sharing with volunteers
 
Once deployed, share the Netlify (or other) URL directly — no account or login required to view or sign up. The in-app "🔗 Copier le lien" button copies whatever URL the app is currently running on, so use it *after* deployment, not from inside Claude.
 
## Notes and limits
 
- **Free Supabase tier** is far more than enough for this use case (a few hundred KB/year of data vs. 500 MB included). The one thing to know: a free project **pauses after 7 days of no activity**. Supabase emails a warning about a week before pausing. If your volunteer traffic is irregular, consider a small weekly cron job (e.g. GitHub Actions) pinging the Supabase REST API to keep it awake — or just manually unpause from the dashboard when needed.
- There is no authentication for volunteers by design — anyone with the link can sign up or cancel a sign-up. Keep the link semi-private (shared directly with your volunteer group) rather than posting it publicly if that matters to you.