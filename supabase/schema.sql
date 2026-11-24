-- Aleesha Cloud — Supabase PostgreSQL, Grants & Row Level Security Blueprint

create extension if not exists "pgcrypto";

-- Ensure authenticated and anon roles can access the public schema
grant usage on schema public to anon, authenticated;

-- 1. Subscription Plans Catalog
create table if not exists public.subscription_plans (
  id text primary key check (id in ('beginner', 'silver', 'gold')),
  name text not null,
  tagline text not null,
  storage_quota_bytes bigint not null,
  monthly_price_usd integer not null default 0,
  annual_price_usd integer not null default 0,
  max_file_size_bytes bigint not null,
  purchasable boolean not null default false,
  updated_at timestamptz not null default now()
);

insert into public.subscription_plans (id, name, tagline, storage_quota_bytes, monthly_price_usd, annual_price_usd, max_file_size_bytes, purchasable)
values
  ('beginner', 'Beginner', 'For personal documents and getting started', 524288000, 0, 0, 26214400, false),
  ('silver', 'Silver', 'For growing workspaces and daily client assets', 5368709120, 9, 90, 262144000, true),
  ('gold', 'Gold', 'For heavy media libraries and executive teams', 21474836480, 24, 240, 2147483648, true)
on conflict (id) do nothing;

-- 2. User Profiles (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  organization text not null default '',
  role text not null default 'user' check (role in ('user', 'admin')),
  status text not null default 'active' check (status in ('active', 'suspended')),
  plan_id text not null default 'beginner' references public.subscription_plans(id),
  storage_used_bytes bigint not null default 0,
  created_at timestamptz not null default now(),
  last_active_at timestamptz not null default now()
);

-- 3. Folders
create table if not exists public.folders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  parent_id uuid references public.folders(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Files Metadata
create table if not exists public.files (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  folder_id uuid references public.folders(id) on delete set null,
  name text not null,
  mime_type text not null,
  extension text not null,
  category text not null,
  size_bytes bigint not null check (size_bytes >= 0),
  storage_path text not null unique,
  deleted_at timestamptz default null,
  uploaded_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Safe migration for existing databases: add soft-delete timestamp column & index
alter table public.files add column if not exists deleted_at timestamptz default null;
create index if not exists files_user_deleted_at_idx on public.files (user_id, deleted_at);

-- 5. Plan Upgrade Requests
create table if not exists public.upgrade_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  current_plan_id text not null references public.subscription_plans(id),
  requested_plan_id text not null references public.subscription_plans(id),
  billing_cycle text not null check (billing_cycle in ('monthly', 'annual')),
  note text not null default '',
  receipt_url text default null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references public.profiles(id),
  review_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Safe migration for existing databases: add payment receipt URL column
alter table public.upgrade_requests add column if not exists receipt_url text default null;

-- Explicit Table Grants (Prevents "permission denied for table profiles" 42501 errors)
grant select on public.subscription_plans to anon, authenticated;
grant update on public.subscription_plans to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.folders to authenticated;
grant select, insert, update, delete on public.files to authenticated;
grant select, insert, update, delete on public.upgrade_requests to authenticated;

-- Helpers: Database-enforced Admin & Self-Role Lookups (security definer prevents RLS recursion)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and lower(trim(role)) = 'admin'
      and lower(trim(status)) = 'active'
  );
$$;

create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.current_user_plan_id()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select plan_id from public.profiles where id = auth.uid();
$$;

grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.current_user_role() to authenticated;
grant execute on function public.current_user_plan_id() to authenticated;

-- Enable Row Level Security on all tables
alter table public.subscription_plans enable row level security;
alter table public.profiles enable row level security;
alter table public.folders enable row level security;
alter table public.files enable row level security;
alter table public.upgrade_requests enable row level security;

-- Plans policies
drop policy if exists "Anyone can read plans" on public.subscription_plans;
create policy "Anyone can read plans" on public.subscription_plans
  for select using (true);

drop policy if exists "Only admins can modify plans" on public.subscription_plans;
create policy "Only admins can modify plans" on public.subscription_plans
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- Profiles policies
drop policy if exists "Users view own profile or admin views all" on public.profiles;
create policy "Users view own profile or admin views all" on public.profiles
  for select to authenticated
  using (auth.uid() = id or public.is_admin());

drop policy if exists "Users insert own default profile" on public.profiles;
create policy "Users insert own default profile" on public.profiles
  for insert to authenticated
  with check (
    auth.uid() = id
    and role = 'user'
    and status = 'active'
    and plan_id = 'beginner'
  );

drop policy if exists "Users update own non-privileged profile fields" on public.profiles;
create policy "Users update own non-privileged profile fields" on public.profiles
  for update to authenticated
  using (auth.uid() = id or public.is_admin())
  with check (
    (
      auth.uid() = id
      and role = public.current_user_role()
      and plan_id = public.current_user_plan_id()
    )
    or public.is_admin()
  );

-- Automatically create a profile row when a new user registers
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, organization, role, status, plan_id)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data->>'organization', ''),
    'user',
    'active',
    'beginner'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Backfill profiles for any existing auth.users created before this trigger was added
insert into public.profiles (id, full_name, email, organization, role, status, plan_id)
select
  u.id,
  coalesce(nullif(trim(u.raw_user_meta_data->>'full_name'), ''), split_part(u.email, '@', 1)),
  u.email,
  coalesce(u.raw_user_meta_data->>'organization', ''),
  'user',
  'active',
  'beginner'
from auth.users u
where u.email is not null
on conflict (id) do nothing;

-- Folders policies
drop policy if exists "Users manage own folders" on public.folders;
create policy "Users manage own folders" on public.folders
  for all to authenticated
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- Files policies
drop policy if exists "Users manage own files" on public.files;
create policy "Users manage own files" on public.files
  for all to authenticated
  using (auth.uid() = user_id or public.is_admin())
  with check (auth.uid() = user_id or public.is_admin());

-- Upgrade requests policies
drop policy if exists "Users read own requests or admin reads all" on public.upgrade_requests;
create policy "Users read own requests or admin reads all" on public.upgrade_requests
  for select to authenticated
  using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Users create own upgrade requests" on public.upgrade_requests;
create policy "Users create own upgrade requests" on public.upgrade_requests
  for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Only admins can review upgrade requests" on public.upgrade_requests;
create policy "Only admins can review upgrade requests" on public.upgrade_requests
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 6. Supabase Storage Bucket & Policies (Private per-user folder isolation)
insert into storage.buckets (id, name, public)
values ('user-files', 'user-files', false)
on conflict (id) do nothing;

drop policy if exists "Users upload own files to user-files" on storage.objects;
create policy "Users upload own files to user-files" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'user-files'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users read own files in user-files" on storage.objects;
create policy "Users read own files in user-files" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'user-files'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );

drop policy if exists "Users delete own files in user-files" on storage.objects;
create policy "Users delete own files in user-files" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'user-files'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );

-- 7. Payment Receipts Storage Bucket & Policies (for plan upgrade proofs)
insert into storage.buckets (id, name, public)
values ('receipts', 'receipts', true)
on conflict (id) do update set public = true;

drop policy if exists "Users upload own payment receipts" on storage.objects;
create policy "Users upload own payment receipts" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'receipts'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Public read access for payment receipts" on storage.objects;
create policy "Public read access for payment receipts" on storage.objects
  for select to public
  using (bucket_id = 'receipts');

drop policy if exists "Users or admins delete payment receipts" on storage.objects;
create policy "Users or admins delete payment receipts" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'receipts'
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );