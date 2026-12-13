-- vnrdates.com foundation migration
-- Review before applying. This does not enable discovery, dating, matching, or chat.
-- Existing FLAMES tables are intentionally untouched.

create extension if not exists pgcrypto;

create schema if not exists private;

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'moderator')),
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  username text unique,
  bio text not null default '',
  branch text,
  study_year smallint check (study_year between 1 and 6),
  interests text[] not null default '{}',
  age_band text check (age_band in ('teen', 'adult')),
  verification_status text not null default 'pending'
    check (verification_status in ('pending', 'approved', 'rejected')),
  account_status text not null default 'pending'
    check (account_status in ('pending', 'active', 'suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Birth date is private and must never be used in discovery queries.
create table if not exists public.profile_private (
  user_id uuid primary key references auth.users(id) on delete cascade,
  date_of_birth date not null,
  age_verified_at timestamptz,
  age_verified_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  id_proof_object_path text not null,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  reviewer_id uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

-- Keep the SECURITY DEFINER helper outside the exposed public schema.
-- It has a fixed search_path, requires an authenticated identity, and is
-- executable only by authenticated users.
create or replace function private.is_vnrdates_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select auth.uid()) is not null
    and exists (
      select 1
      from public.user_roles
      where user_id = (select auth.uid())
        and role in ('admin', 'moderator')
    );
$$;

revoke all on function private.is_vnrdates_admin() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.is_vnrdates_admin() to authenticated;

alter table public.user_roles enable row level security;
alter table public.profiles enable row level security;
alter table public.profile_private enable row level security;
alter table public.verifications enable row level security;

grant select on public.user_roles to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.profile_private to authenticated;
grant select, insert, update on public.verifications to authenticated;

drop policy if exists "Users can read own role" on public.user_roles;
create policy "Users can read own role"
on public.user_roles for select to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
on public.profiles for select to authenticated
using (id = (select auth.uid()) or (select private.is_vnrdates_admin()));

drop policy if exists "Users can create own pending profile" on public.profiles;
create policy "Users can create own pending profile"
on public.profiles for insert to authenticated
with check (
  id = (select auth.uid())
  and age_band is null
  and verification_status = 'pending'
  and account_status = 'pending'
);

create or replace function public.protect_profile_review_fields()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not (select private.is_vnrdates_admin()) then
    new.age_band := old.age_band;
    new.verification_status := old.verification_status;
    new.account_status := old.account_status;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

revoke all on function public.protect_profile_review_fields() from public, anon, authenticated;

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
using ((select private.is_vnrdates_admin()))
with check ((select private.is_vnrdates_admin()));

drop policy if exists "User reads own private details" on public.profile_private;
create policy "User reads own private details"
on public.profile_private for select to authenticated
using (user_id = (select auth.uid()) or (select private.is_vnrdates_admin()));

drop policy if exists "User adds own birth date once" on public.profile_private;
create policy "User adds own birth date once"
on public.profile_private for insert to authenticated
with check (
  user_id = (select auth.uid())
  and age_verified_at is null
  and age_verified_by is null
);

drop policy if exists "Admins verify age" on public.profile_private;
create policy "Admins verify age"
on public.profile_private for update to authenticated
using ((select private.is_vnrdates_admin()))
with check ((select private.is_vnrdates_admin()));

drop policy if exists "User reads own verification" on public.verifications;
create policy "User reads own verification"
on public.verifications for select to authenticated
using (user_id = (select auth.uid()) or (select private.is_vnrdates_admin()));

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
using ((select private.is_vnrdates_admin()))
with check ((select private.is_vnrdates_admin()));

-- ID cards and profile photos are private buckets, never public URLs.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('id_proofs', 'id_proofs', false, 10485760, array['image/jpeg', 'image/png', 'application/pdf']),
  ('profile_photos', 'profile_photos', false, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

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
    or (select private.is_vnrdates_admin())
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
  bucket_id in ('id_proofs', 'profile_photos')
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

-- Assign the first trusted admin manually after confirming the account UUID:
-- insert into public.user_roles (user_id, role)
-- values ('YOUR-AUTH-USER-UUID', 'admin');
--
-- Define and publish an ID-document retention policy before collecting IDs.
-- Do not enable discovery, dating, messaging, or matching until age separation,
-- verification, consent, moderation, and legal safeguards have been tested.

-- Seven-day ID proof retention after an administrator approves or rejects.
-- Storage objects must be deleted through the Storage API, not SQL.
alter table public.verifications
  alter column id_proof_object_path drop not null,
  add column if not exists id_proof_delete_after timestamptz,
  add column if not exists id_proof_deleted_at timestamptz;

create or replace function public.set_id_proof_retention_deadline()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.status = 'pending'
     and new.status in ('approved', 'rejected') then
    new.reviewed_at := coalesce(new.reviewed_at, now());
    new.id_proof_delete_after := new.reviewed_at + interval '7 days';
  end if;
  return new;
end;
$$;

revoke all on function public.set_id_proof_retention_deadline() from public, anon, authenticated;

drop trigger if exists set_id_proof_retention_deadline on public.verifications;
create trigger set_id_proof_retention_deadline
before update of status on public.verifications
for each row execute function public.set_id_proof_retention_deadline();

comment on column public.verifications.id_proof_delete_after is
  'Scheduled deletion deadline: seven days after approval or rejection. A scheduled Edge Function must delete the Storage object via the Storage API.';
comment on column public.verifications.id_proof_deleted_at is
  'Timestamp when the private Storage object was successfully deleted through the Storage API.';
