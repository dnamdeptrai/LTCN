create table if not exists public.allowed_users (
  singleton boolean primary key default true check (singleton),
  email text not null unique,
  created_at timestamptz not null default now(),
  constraint allowed_users_email_format check (email = lower(email) and position('@' in email) > 1)
);

alter table public.allowed_users enable row level security;
revoke all on public.allowed_users from anon, authenticated;

create or replace function public.is_allowed_user()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.allowed_users as allowed
    where allowed.email = lower(auth.jwt() ->> 'email')
  );
$$;

revoke all on function public.is_allowed_user() from public, anon;
grant execute on function public.is_allowed_user() to authenticated;

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 120),
  date date not null,
  start_time time not null,
  end_time time not null,
  category text not null check (category in ('Công việc', 'Cá nhân', 'Học tập', 'Sức khỏe')),
  priority text not null default 'Trung bình' check (priority in ('Thấp', 'Trung bình', 'Cao')),
  is_completed boolean not null default false,
  note text not null default '' check (char_length(note) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint events_valid_time_range check (end_time > start_time)
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('income', 'expense')),
  amount numeric(14, 0) not null check (amount > 0),
  category text not null check (char_length(btrim(category)) between 1 and 60),
  date date not null,
  note text not null default '' check (char_length(note) <= 250),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists events_user_date_idx on public.events (user_id, date, start_time);
create index if not exists transactions_user_date_idx on public.transactions (user_id, date desc);

alter table public.events enable row level security;
alter table public.events force row level security;
alter table public.transactions enable row level security;
alter table public.transactions force row level security;

create policy "Allowed user reads own events"
  on public.events for select to authenticated
  using (user_id = (select auth.uid()) and (select public.is_allowed_user()));
create policy "Allowed user creates own events"
  on public.events for insert to authenticated
  with check (user_id = (select auth.uid()) and (select public.is_allowed_user()));
create policy "Allowed user updates own events"
  on public.events for update to authenticated
  using (user_id = (select auth.uid()) and (select public.is_allowed_user()))
  with check (user_id = (select auth.uid()) and (select public.is_allowed_user()));
create policy "Allowed user deletes own events"
  on public.events for delete to authenticated
  using (user_id = (select auth.uid()) and (select public.is_allowed_user()));

create policy "Allowed user reads own transactions"
  on public.transactions for select to authenticated
  using (user_id = (select auth.uid()) and (select public.is_allowed_user()));
create policy "Allowed user creates own transactions"
  on public.transactions for insert to authenticated
  with check (user_id = (select auth.uid()) and (select public.is_allowed_user()));
create policy "Allowed user updates own transactions"
  on public.transactions for update to authenticated
  using (user_id = (select auth.uid()) and (select public.is_allowed_user()))
  with check (user_id = (select auth.uid()) and (select public.is_allowed_user()));
create policy "Allowed user deletes own transactions"
  on public.transactions for delete to authenticated
  using (user_id = (select auth.uid()) and (select public.is_allowed_user()));

grant select, insert, update, delete on public.events to authenticated;
grant select, insert, update, delete on public.transactions to authenticated;
