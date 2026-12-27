-- Build with Beep: families, children and their progress.
--
-- Children are stored by nickname only. No surname, email, birthday or photo.
-- Deleting a family or a child removes everything recorded about them.

create table families (
  id uuid primary key default gen_random_uuid(),
  parent_name text not null check (char_length(parent_name) between 1 and 60),
  email text not null,
  password_hash text not null,
  family_code text not null unique,
  consent_at timestamptz not null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create unique index families_email_key on families (lower(email));

create table kids (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references families (id) on delete cascade,
  nickname text not null check (char_length(nickname) between 1 and 20),
  age_group text not null check (age_group in ('7-10', '11-15')),
  buddy text not null,
  buddy_colour text not null,
  secret_hash text not null,
  game jsonb not null default '{}'::jsonb,
  -- Where their device is set to, such as Europe/London, so "today" means their today.
  time_zone text,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz
);

create index kids_family_id_idx on kids (family_id);

-- One row for each mission a child has opened.
create table lesson_progress (
  kid_id uuid not null references kids (id) on delete cascade,
  lesson int not null check (lesson between 1 and 6),
  step text not null,
  seconds int not null default 0 check (seconds >= 0),
  tries int not null default 0,
  sticker jsonb,
  started_at timestamptz not null default now(),
  last_beat_at timestamptz,
  completed_at timestamptz,
  primary key (kid_id, lesson)
);

-- Time spent each day, for the parent report. Lesson 0 is playing the finished game.
create table daily_activity (
  kid_id uuid not null references kids (id) on delete cascade,
  day date not null,
  lesson int not null check (lesson between 0 and 6),
  seconds int not null default 0 check (seconds >= 0),
  primary key (kid_id, day, lesson)
);

-- What a child asked Beep for, and when they started and finished.
create table events (
  id bigint generated always as identity primary key,
  kid_id uuid not null references kids (id) on delete cascade,
  lesson int not null check (lesson between 0 and 6),
  day date not null,
  kind text not null check (kind in ('start', 'ask', 'finish')),
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index events_kid_id_idx on events (kid_id, created_at desc);

-- Slows down anyone guessing passwords. Keys are hashed, so no IP address is stored.
create table sign_in_attempts (
  key text primary key,
  attempts int not null,
  window_started_at timestamptz not null
);

-- The website talks to the database from the server only. Row level security
-- with no policies shuts Supabase's public API out of every table.
alter table families enable row level security;
alter table kids enable row level security;
alter table lesson_progress enable row level security;
alter table daily_activity enable row level security;
alter table events enable row level security;
alter table sign_in_attempts enable row level security;
