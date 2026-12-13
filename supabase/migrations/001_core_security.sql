-- vnrdates.com foundation migration
-- Apply in Supabase SQL Editor only after reviewing the safeguarding and privacy plan.
-- This migration does NOT enable discovery, dating, matching, or chat.

create extension if not exists pgcrypto;

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'moderator')),
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  bio text not null default '',
  branch text,
  study_year smallint,
  interests text[] not null default '{}',
  age_band text check (age_band in ('teen', 'adult')),
  verification_status text not null default 'pending'
    check (verification_status in ('pending', 'approved', 'rejected')),
  account_status text not null default 'pending'
    check (account_status in ('pending', 'active', 'suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Sensitive birth date is isolated from profile/discovery data.
create table if not exists public.profile_private (
  user_id uuid primary key references auth.users(id) on delete cascade,
  date_of_birth date not null,
  age_verified_at timestamptz,
  age_verified_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  id_proof_object_path text not null,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  reviewer_id uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id)
);

create or replace function public.is_vnrdates_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = (select auth.uid())
      and role in ('admin', 'moderator')
  );
$$;

alter table public.user_roles enable row level security;
alter table public.profiles enable row level security;
alter table public.profile_private enable row level security;
alter table public.verifications enable row level security;

-- Users can only read their own role row. No client-side role assignment.
drop policy if exists "Users can read own role" on public.user_roles;
create policy "Users can read own role"
on public.user_roles for select to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
on public.profiles for select to authenticated
using (id = (select auth.uid()) or public.is_vnrdates_admin());

drop policy if exists "Users can create own pending profile" on public.profiles;
create policy "Users can create own pending profile"
on public.profiles for insert to authenticated
with check (
  id = (select auth.uid())
  and age_band is null
  and verification_status = 'pending'
  and account_status = 'pending'
);

-- Prevent users from changing server-reviewed fields through the public client.
create or replace function public.protect_profile_review_fields()
returns trigger
language plpgsql
set search_path = ''
as $
begin
  if not public.is_vnrdates_admin() then
    new.age_band := old.age_band;
    new.verification_status := old.verification_status;
    new.account_status := old.account_status;
  end if;
  new.updated_at := now();
  return new;
end;
$;

drop trigger if exists protect_profile_review_fields on public.profiles;
create trigger protect_profile_review_fields
before update on public.profiles
for each row execute function public.protect_profile_review_fields();

drop policy if exists "Users can edit own basic profile" on public.profiles;
create policy "Users can edit own basic profile"
on public.profiles for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

drop policy if exists "Admin can review profiles" on public.profiles;
create policy "Admin can review profiles"
on public.profiles for update to authenticated
using (public.is_vnrdates_admin())
with check (public.is_vnrdates_admin());

drop policy if exists "User reads own private details" on public.profile_private;
create policy "User reads own private details"
on public.profile_private for select to authenticated
using (user_id = (select auth.uid()) or public.is_vnrdates_admin());

drop policy if exists "User adds own birth date once" on public.profile_private;
create policy "User adds own birth date once"
on public.profile_private for insert to authenticated
with check (user_id = (select auth.uid()) and age_verified_at is null and age_verified_by is null);

drop policy if exists "Admins verify age" on public.profile_private;
create policy "Admins verify age"
on public.profile_private for update to authenticated
using (public.is_vnrdates_admin())
with check (public.is_vnrdates_admin());

drop policy if exists "User reads own verification" on public.verifications;
create policy "User reads own verification"
on public.verifications for select to authenticated
using (user_id = (select auth.uid()) or public.is_vnrdates_admin());

drop policy if exists "User submits own verification once" on public.verifications;
create policy "User submits own verification once"
on public.verifications for insert to authenticated
with check (
  user_id = (select auth.uid())
  and status = 'pending'
  and reviewer_id is null
  and reviewed_at is null
);

drop policy if exists "Admins review verification" on public.verifications;
create policy "Admins review verification"
on public.verifications for update to authenticated
using (public.is_vnrdates_admin())
with check (public.is_vnrdates_admin());

-- Private buckets: never expose ID documents or profile photos through public URLs.
insert into storage.buckets (id, name, public)
values ('id_proofs', 'id_proofs', false), ('profile_photos', 'profile_photos', false)
on conflict (id) do update set public = false;

drop policy if exists "Users upload own ID proof" on storage.objects;
create policy "Users upload own ID proof"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'id_proofs'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "Users read own ID proof or admins" on storage.objects;
create policy "Users read own ID proof or admins"
on storage.objects for select to authenticated
using (
  bucket_id = 'id_proofs'
  and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or public.is_vnrdates_admin()
  )
);

drop policy if exists "Users upload own profile photos" on storage.objects;
create policy "Users upload own profile photos"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'profile_photos'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "Users read own profile photos" on storage.objects;
create policy "Users read own profile photos"
on storage.objects for select to authenticated
using (
  bucket_id = 'profile_photos'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "Users update own profile photos" on storage.objects;
create policy "Users update own profile photos"
on storage.objects for update to authenticated
using (
  bucket_id = 'profile_photos'
  and (storage.foldername(name))[1] = (select auth.uid())::text
)
with check (
  bucket_id = 'profile_photos'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "Users delete own private files" on storage.objects;
create policy "Users delete own private files"
on storage.objects for delete to authenticated
using (
  (bucket_id in ('id_proofs', 'profile_photos'))
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

-- IMPORTANT: Assign the first trusted admin manually from the SQL Editor after signup:
-- insert into public.user_roles (user_id, role)
-- values ('YOUR-AUTH-USER-UUID', 'admin');
--
-- Do not run discovery, messaging, or matching until age verification, consent,
-- moderation, and legal safeguards have been reviewed and tested.
