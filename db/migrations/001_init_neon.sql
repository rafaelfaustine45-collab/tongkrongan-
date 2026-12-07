-- =============================================================================
-- KUMPUL.DESA - Neon Serverless PostgreSQL Schema (Next.js + Auth.js + Vercel)
-- Jalankan file ini di Neon SQL Editor (Console > SQL Editor > Run)
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. USERS & ROLE-BASED ACCESS CONTROL (admin | anggota)
-- -----------------------------------------------------------------------------
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  password_hash text,
  display_name text not null default 'Pemuda Desa',
  avatar_url text,
  dusun text not null default 'Dusun Krajan',
  role text not null default 'anggota' check (role in ('admin', 'anggota')),
  provider text not null default 'credentials',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists users_role_idx on public.users (role);

-- -----------------------------------------------------------------------------
-- 2. HANGOUT SPOTS, CHECK-INS, AND LIVE REVIEWS
-- -----------------------------------------------------------------------------
create table if not exists public.hangout_spots (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  name text not null,
  category text not null check (category in ('Angkringan', 'Warkop & Kedai', 'Gazebo Sawah', 'Balai & Pos', 'Lapangan & Olahraga')),
  dusun text not null,
  address_hint text not null,
  open_hours text not null,
  is_open_now boolean not null default true,
  price_range text not null,
  budget_tier text not null check (budget_tier in ('Gratis', 'Hemat', 'Santai')),
  wifi_mbps integer,
  plug_count text not null check (plug_count in ('Banyak', 'Terbatas', 'Tidak Ada')),
  crowd text not null default 'Santai' check (crowd in ('Sepi', 'Santai', 'Rame', 'Penuh')),
  vibes text[] not null default '{}',
  signature_items text[] not null default '{}',
  description text not null,
  map_x integer not null default 50 check (map_x between 5 and 95),
  map_y integer not null default 50 check (map_y between 5 and 95),
  accent_tone text not null default 'terracotta' check (accent_tone in ('terracotta', 'pandan', 'kunyit', 'senja')),
  is_verified boolean not null default true,
  created_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists hangout_spots_created_by_idx on public.hangout_spots (created_by);
create index if not exists hangout_spots_verified_idx on public.hangout_spots (is_verified);

create table if not exists public.spot_checkins (
  id uuid primary key default gen_random_uuid(),
  spot_id uuid not null references public.hangout_spots(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (spot_id, user_id)
);

create index if not exists spot_checkins_spot_id_idx on public.spot_checkins (spot_id);
create index if not exists spot_checkins_user_id_idx on public.spot_checkins (user_id);

create table if not exists public.spot_reviews (
  id uuid primary key default gen_random_uuid(),
  spot_id uuid not null references public.hangout_spots(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  comment text not null,
  vibe_note text not null default 'Nyaman & Asik',
  created_at timestamptz not null default now()
);

create index if not exists spot_reviews_spot_id_idx on public.spot_reviews (spot_id);
create index if not exists spot_reviews_user_id_idx on public.spot_reviews (user_id);

-- -----------------------------------------------------------------------------
-- 3. OPEN LOBBY / AJAKIN & LOBBY MEMBERS
-- -----------------------------------------------------------------------------
create table if not exists public.youth_lobbies (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in ('Mabar', 'Olahraga', 'Nugas', 'Musik & Nobar')),
  spot_id uuid references public.hangout_spots(id) on delete set null,
  spot_name text not null,
  host_id uuid not null references public.users(id) on delete cascade,
  time_label text not null,
  note text not null,
  max_members integer not null default 5 check (max_members between 2 and 50),
  tags text[] not null default '{}',
  created_at timestamptz not null default now()
);

create index if not exists youth_lobbies_spot_id_idx on public.youth_lobbies (spot_id);
create index if not exists youth_lobbies_host_id_idx on public.youth_lobbies (host_id);

create table if not exists public.lobby_members (
  id uuid primary key default gen_random_uuid(),
  lobby_id uuid not null references public.youth_lobbies(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  unique (lobby_id, user_id)
);

create index if not exists lobby_members_lobby_id_idx on public.lobby_members (lobby_id);
create index if not exists lobby_members_user_id_idx on public.lobby_members (user_id);

-- -----------------------------------------------------------------------------
-- 4. AGENDA PEMUDA & RSVPs
-- -----------------------------------------------------------------------------
create table if not exists public.youth_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in ('Turnamen', 'Musik & Seni', 'Kreatif & Skill', 'Sosial Desa')),
  date_label text not null,
  time_label text not null,
  location text not null,
  organizer text not null,
  description text not null,
  highlight_badge text,
  status text not null default 'approved' check (status in ('approved', 'pending', 'rejected')),
  created_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists youth_events_status_idx on public.youth_events (status);
create index if not exists youth_events_created_by_idx on public.youth_events (created_by);

create table if not exists public.event_rsvps (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.youth_events(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (event_id, user_id)
);

create index if not exists event_rsvps_event_id_idx on public.event_rsvps (event_id);
create index if not exists event_rsvps_user_id_idx on public.event_rsvps (user_id);

-- -----------------------------------------------------------------------------
-- 5. SUARA PEMUDA (POLLS & MADING DIGITAL)
-- -----------------------------------------------------------------------------
create table if not exists public.youth_polls (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  context text not null,
  closes_in text not null default 'Berakhir minggu ini',
  is_active boolean not null default true,
  created_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists youth_polls_created_by_idx on public.youth_polls (created_by);

create table if not exists public.poll_options (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.youth_polls(id) on delete cascade,
  label text not null,
  sort_order integer not null default 0
);

create index if not exists poll_options_poll_id_idx on public.poll_options (poll_id);

create table if not exists public.poll_votes (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.youth_polls(id) on delete cascade,
  option_id uuid not null references public.poll_options(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (poll_id, user_id)
);

create index if not exists poll_votes_poll_id_idx on public.poll_votes (poll_id);
create index if not exists poll_votes_option_id_idx on public.poll_votes (option_id);
create index if not exists poll_votes_user_id_idx on public.poll_votes (user_id);

create table if not exists public.mading_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  tag text not null check (tag in ('Info Jalan', 'Titip Barang', 'Cari Teman', 'Curhat Desa')),
  message text not null,
  color text not null default 'kunyit' check (color in ('cream', 'kunyit', 'pandan', 'terracotta')),
  is_anonymous boolean not null default false,
  is_pinned boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists mading_notes_user_id_idx on public.mading_notes (user_id);

create table if not exists public.mading_likes (
  id uuid primary key default gen_random_uuid(),
  note_id uuid not null references public.mading_notes(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (note_id, user_id)
);

create index if not exists mading_likes_note_id_idx on public.mading_likes (note_id);
create index if not exists mading_likes_user_id_idx on public.mading_likes (user_id);

-- -----------------------------------------------------------------------------
-- 6. RADAR JAJAN & LIVE INFO DESA ANNOUNCEMENTS
-- -----------------------------------------------------------------------------
create table if not exists public.jajan_stalls (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_name text not null,
  near_spot text not null,
  price_start text not null,
  open_time text not null,
  best_seller text not null,
  promo_note text not null,
  category text not null check (category in ('Makanan', 'Minuman', 'Rental Alat')),
  is_active boolean not null default true,
  created_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists jajan_stalls_created_by_idx on public.jajan_stalls (created_by);

create table if not exists public.village_announcements (
  id uuid primary key default gen_random_uuid(),
  message text not null,
  is_active boolean not null default true,
  created_by uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists village_announcements_active_idx on public.village_announcements (is_active);
