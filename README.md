# ai0-logs

Audit log viewer for AI0 — SuperAdmin only. Deployed to `ai0-logs.pages.dev`.

## Stack
- React + Vite
- Supabase (Auth via GitHub OAuth, Postgres, Edge Functions)
- Cloudflare Pages

---

## Setup

### 1. Environment variables

Copy `.env.example` to `.env`:

```
VITE_SUPABASE_URL=https://rnneagijosmsvbakzhpc.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
```

For Cloudflare Pages, add these same two vars under Settings → Environment Variables.

---

### 2. Supabase SQL

Run this once in the Supabase SQL Editor:

```sql
create table if not exists audit_logs (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz default now(),
  user_email  text,
  event_type  text not null,
  description text,
  ip_address  text,
  user_agent  text,
  device_name text,
  metadata    jsonb default '{}'
);

create table if not exists user_devices (
  id          uuid primary key default gen_random_uuid(),
  user_email  text not null,
  device_name text,
  os          text,
  browser     text,
  ip_address  text,
  location    text,
  is_active   boolean default false,
  last_seen   timestamptz default now()
);

alter table audit_logs   enable row level security;
alter table user_devices enable row level security;

-- SuperAdmin sees all
create policy "superadmin_logs"    on audit_logs   for select using (auth.jwt()->>'email' = 'maxmicallefa@gmail.com');
create policy "superadmin_devices" on user_devices for select using (auth.jwt()->>'email' = 'maxmicallefa@gmail.com');

-- Standard users see only their own
create policy "own_logs"    on audit_logs   for select using (user_email = auth.jwt()->>'email');
create policy "own_devices" on user_devices for select using (user_email = auth.jwt()->>'email');

-- Allow writes
create policy "insert_logs" on audit_logs   for insert with check (true);
create policy "all_devices" on user_devices for all   with check (true);
```

---

### 3. GitHub OAuth in Supabase

1. Go to **Authentication → Providers → GitHub** and enable it
2. Create a GitHub OAuth App at https://github.com/settings/developers
3. Set the callback URL to: `https://rnneagijosmsvbakzhpc.supabase.co/auth/v1/callback`
4. Paste Client ID + Secret into Supabase
5. Add `https://ai0-logs.pages.dev` to **Authentication → URL Configuration → Redirect URLs**

---

### 4. Deploy the Edge Function

```bash
npm install -g supabase
supabase login
supabase link --project-ref rnneagijosmsvbakzhpc
supabase functions deploy log-session
```

---

### 5. Deploy to Cloudflare Pages

Push this repo to GitHub as `maxmicallefa-cloud/ai0-logs`, then in Cloudflare Pages:

- **Build command:** `npm run build`
- **Output directory:** `dist`
- **Environment variables:** `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`

---

## Access control

| Email | Role | Access |
|---|---|---|
| maxmicallefa@gmail.com | SuperAdmin | Full dashboard |
| anyone else | — | Locked screen |
