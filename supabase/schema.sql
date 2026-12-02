begin;

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('candidate', 'employer')),
  created_at timestamptz not null default now()
);

create or replace function public.current_app_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select role
  from public.user_roles
  where user_id = auth.uid()
$$;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_role text;
begin
  requested_role := new.raw_user_meta_data ->> 'role';
  if requested_role is null or requested_role not in ('candidate', 'employer') then
    requested_role := 'candidate';
  end if;

  insert into public.user_roles (user_id, role)
  values (new.id, requested_role)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_auth_user();

insert into public.user_roles (user_id, role)
select
  id,
  case
    when raw_user_meta_data ->> 'role' = 'employer' then 'employer'
    else 'candidate'
  end
from auth.users
on conflict (user_id) do nothing;

create table if not exists public.account_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('candidate', 'employer')),
  data jsonb not null default '{}'::jsonb check (jsonb_typeof(data) = 'object'),
  updated_at timestamptz not null default now()
);

create table if not exists public.student_public_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  city text not null default '',
  specialty text not null,
  skills text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.company_jobs (
  id text primary key,
  owner_id uuid not null references auth.users (id) on delete cascade,
  expires_at timestamptz not null,
  status text not null default 'pending_review'
    check (status in ('pending_review', 'pending_company_verification', 'approved')),
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  updated_at timestamptz not null default now()
);

create index if not exists company_jobs_owner_idx
  on public.company_jobs (owner_id, updated_at desc);
create index if not exists company_jobs_public_idx
  on public.company_jobs (expires_at)
  where status = 'approved';

alter table public.user_roles enable row level security;
alter table public.account_state enable row level security;
alter table public.student_public_profiles enable row level security;
alter table public.company_jobs enable row level security;

drop policy if exists "Users read their role" on public.user_roles;
create policy "Users read their role"
  on public.user_roles for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "Users manage own account state" on public.account_state;
create policy "Users manage own account state"
  on public.account_state for all to authenticated
  using (
    user_id = auth.uid()
    and role = public.current_app_role()
  )
  with check (
    user_id = auth.uid()
    and role = public.current_app_role()
  );

drop policy if exists "Students manage their public profile" on public.student_public_profiles;
create policy "Students manage their public profile"
  on public.student_public_profiles for all to authenticated
  using (
    user_id = auth.uid()
    and public.current_app_role() = 'candidate'
  )
  with check (
    user_id = auth.uid()
    and public.current_app_role() = 'candidate'
  );
drop policy if exists "Employers read public student profiles" on public.student_public_profiles;
create policy "Employers read public student profiles"
  on public.student_public_profiles for select to authenticated
  using (public.current_app_role() = 'employer');

drop policy if exists "Employers read own and approved jobs" on public.company_jobs;
create policy "Employers read own and approved jobs"
  on public.company_jobs for select to authenticated
  using (
    owner_id = auth.uid()
    or (status = 'approved' and expires_at > now())
  );
drop policy if exists "Employers create pending jobs" on public.company_jobs;
create policy "Employers create pending jobs"
  on public.company_jobs for insert to authenticated
  with check (
    owner_id = auth.uid()
    and public.current_app_role() = 'employer'
    and status in ('pending_review', 'pending_company_verification')
  );
drop policy if exists "Employers update their pending jobs" on public.company_jobs;
create policy "Employers update their pending jobs"
  on public.company_jobs for update to authenticated
  using (owner_id = auth.uid() and public.current_app_role() = 'employer')
  with check (
    owner_id = auth.uid()
    and public.current_app_role() = 'employer'
    and status in ('pending_review', 'pending_company_verification')
  );
drop policy if exists "Employers delete their pending jobs" on public.company_jobs;
create policy "Employers delete their pending jobs"
  on public.company_jobs for delete to authenticated
  using (
    owner_id = auth.uid()
    and public.current_app_role() = 'employer'
    and status in ('pending_review', 'pending_company_verification')
  );
drop policy if exists "Anyone reads approved active jobs" on public.company_jobs;
create policy "Anyone reads approved active jobs"
  on public.company_jobs for select to anon
  using (status = 'approved' and expires_at > now());

grant execute on function public.current_app_role() to authenticated;
grant select on public.user_roles to authenticated;
grant select, insert, update, delete on public.account_state to authenticated;
grant select, insert, update, delete on public.student_public_profiles to authenticated;
grant select, insert, update, delete on public.company_jobs to authenticated;
grant select on public.company_jobs to anon;

commit;
