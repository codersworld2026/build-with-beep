-- What the teacher has changed on the website, such as their passcode (saved scrambled).
create table teacher_settings (
  name text primary key,
  value jsonb not null,
  changed_at timestamptz not null default now()
);

alter table teacher_settings enable row level security;
