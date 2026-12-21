-- ============================================================
-- PESANTREN ALAM THALIBIN — Skema Supabase
-- Jalankan di SQL Editor Supabase. Frontend memakai anon key
-- (hardcode di CFG). Ini game-grade; perketat RLS bila produksi.
-- ============================================================
create extension if not exists pgcrypto;

create table if not exists players (
  id uuid primary key default gen_random_uuid(),
  username text unique not null,
  pass text not null,
  nama text not null,
  gender text not null check (gender in ('putra','putri')),
  role text default 'player',
  rank text default 'santri',
  level int default 1,
  xp int default 0,
  dinar int default 12,
  dirham int default 0,
  health real default 100,
  hunger real default 100,
  thirst real default 100,
  energy real default 100,
  status text default 'normal',
  sick_until bigint default 0,
  ban_until bigint default 0,
  fine int default 0,
  wudhu boolean default false,
  puasa boolean default false,
  pos_x real default 0,
  pos_z real default 270,
  extra_time bigint default 0,
  last_stipend text default '',
  kyai_since bigint default 0,
  tarawih int default 0,
  seen_at timestamptz default now(),
  created_at timestamptz default now()
);

create table if not exists messages (
  id bigint generated always as identity primary key,
  room text not null,
  sender text, nama text, text text not null,
  ts timestamptz default now()
);
create index if not exists idx_msg_room on messages(room, ts);

create table if not exists attendance (
  id bigint generated always as identity primary key,
  player_id uuid, nama text, kelas text, mission_key text,
  ts timestamptz default now()
);

create table if not exists quizzes (
  id uuid primary key default gen_random_uuid(),
  title text, questions jsonb not null,
  start_min text, end_min text,
  active boolean default true,
  created_by uuid,
  ts timestamptz default now()
);

create table if not exists quiz_submissions (
  id bigint generated always as identity primary key,
  quiz_id uuid, player_id uuid, score int, total int,
  ts timestamptz default now()
);

create table if not exists properties (
  id text primary key,             -- id bangunan dunia (b0..b599)
  owner_id uuid, owner_nama text,
  mode text,                       -- 'sewa' | 'milik'
  expires bigint default 0,
  price int default 0,
  listed boolean default false,
  list_price int default 0
);

create table if not exists transactions (
  id bigint generated always as identity primary key,
  player_id uuid, kind text, amount int, note text,
  ts timestamptz default now()
);

create table if not exists sanctions (
  id bigint generated always as identity primary key,
  player_id uuid, kind text, until_ts bigint, fine int, reason text,
  ts timestamptz default now()
);

create table if not exists audio_assets (
  slot text primary key,           -- subuh/dzuhur/ashar/maghrib/isya/bangun/sore/malam
  nama text, data_url text,        -- audio di-encode (maks 2MB) — alternatif: Supabase Storage/Drive
  enabled boolean default true,
  uploaded_by uuid,
  ts timestamptz default now()
);

create table if not exists announcements (
  id bigint generated always as identity primary key,
  text text, by text,
  ts timestamptz default now()
);

create table if not exists missions_custom (
  id uuid primary key default gen_random_uuid(),
  judul text, lokasi text, start text, "end" text,
  durasi int, xp int, tanggal text,
  ts timestamptz default now()
);

-- RLS game-grade (anon penuh). Produksi: ganti dengan auth.uid() + policy per kolom.
do $$
declare t text;
begin
  foreach t in array array['players','messages','attendance','quizzes','quiz_submissions',
    'properties','transactions','sanctions','audio_assets','announcements','missions_custom']
  loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists game_all on %I', t);
    execute format('create policy game_all on %I for all to anon, authenticated using (true) with check (true)', t);
  end loop;
end $$;

-- Realtime chat (opsional, frontend otomatis fallback polling)
alter publication supabase_realtime add table messages;

-- Seed admin (login: admin / admin123)
insert into players (username, pass, nama, gender, role, rank, dinar)
values ('admin', encode(sha256('admin123'::bytea),'hex'), 'Pengasuh Admin', 'putra', 'admin', 'admin', 999)
on conflict (username) do nothing;

insert into messages (room, sender, nama, text) values
 ('putra','Sistem','Sistem','Assalamu''alaikum! Kanal ikhwan — jaga adab.'),
 ('putri','Sistem','Sistem','Assalamu''alaikum! Kanal akhwat — jaga adab.');
