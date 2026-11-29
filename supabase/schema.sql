-- ============================================================
--  منصة تدريبنا — مخطط قاعدة البيانات المركزية (Supabase / Postgres)
--  آمن للتشغيل أكثر من مرة (idempotent)
-- ============================================================

create extension if not exists "pgcrypto";

-- ---------- الأنواع ----------
do $$ begin
  create type public.staff_role as enum ('super_admin', 'admin', 'university', 'viewer');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.application_status as enum ('new', 'reviewing', 'accepted', 'rejected', 'archived');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.org_type as enum ('platform', 'university', 'entity');
exception when duplicate_object then null; end $$;

-- ---------- الجهات (جاهزة للشراكة مع الجامعات) ----------
create table if not exists public.organizations (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  type        public.org_type not null default 'university',
  domain      text,
  created_at  timestamptz not null default now()
);

-- ---------- فريق العمل والصلاحيات ----------
create table if not exists public.staff (
  user_id          uuid primary key references auth.users(id) on delete cascade,
  full_name        text,
  role             public.staff_role not null default 'viewer',
  organization_id  uuid references public.organizations(id) on delete set null,
  created_at       timestamptz not null default now()
);

-- ---------- طلبات الطلاب ----------
create table if not exists public.student_applications (
  id               uuid primary key default gen_random_uuid(),
  full_name        text not null check (char_length(full_name) between 3 and 120),
  email            text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone            text not null check (char_length(phone) between 9 and 20),
  gender           text,
  university       text not null,
  major            text not null,
  degree           text not null,
  graduation_year  int  check (graduation_year between 2000 and 2100),
  region           text not null,
  city             text,
  training_type    text not null,
  available_from   date,
  duration_weeks   int check (duration_weeks between 1 and 104),
  linkedin_url     text,
  notes            text check (char_length(notes) <= 2000),
  consent          boolean not null default false check (consent),
  status           public.application_status not null default 'new',
  organization_id  uuid references public.organizations(id) on delete set null,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- ---------- طلبات الشركات ----------
create table if not exists public.company_applications (
  id               uuid primary key default gen_random_uuid(),
  company_name     text not null check (char_length(company_name) between 2 and 160),
  cr_number        text,
  sector           text not null,
  company_size     text not null,
  contact_name     text not null,
  job_title        text,
  email            text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone            text not null check (char_length(phone) between 9 and 20),
  region           text not null,
  city             text,
  seats            int not null check (seats between 1 and 10000),
  majors_needed    text,
  training_mode    text not null,
  website          text,
  notes            text check (char_length(notes) <= 2000),
  consent          boolean not null default false check (consent),
  status           public.application_status not null default 'new',
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index if not exists student_apps_created_idx on public.student_applications (created_at desc);
create index if not exists student_apps_region_idx  on public.student_applications (region);
create index if not exists student_apps_org_idx     on public.student_applications (organization_id);
create index if not exists company_apps_created_idx on public.company_applications (created_at desc);
create index if not exists company_apps_region_idx  on public.company_applications (region);

-- ---------- سجل التدقيق ----------
create table if not exists public.audit_log (
  id          bigint generated always as identity primary key,
  actor       uuid,
  action      text not null,
  table_name  text not null,
  record_id   uuid,
  details     jsonb,
  created_at  timestamptz not null default now()
);

-- ---------- دوال الصلاحيات ----------
create or replace function public.current_role_name()
returns public.staff_role language sql stable security definer set search_path = public as $$
  select role from public.staff where user_id = auth.uid()
$$;

create or replace function public.current_org()
returns uuid language sql stable security definer set search_path = public as $$
  select organization_id from public.staff where user_id = auth.uid()
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.current_role_name() in ('super_admin','admin'), false)
$$;

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.staff where user_id = auth.uid())
$$;

-- ---------- updated_at + التدقيق ----------
create or replace function public.touch_and_audit()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.updated_at := now();
  if new.status is distinct from old.status then
    insert into public.audit_log (actor, action, table_name, record_id, details)
    values (auth.uid(), 'status_change', tg_table_name, new.id,
            jsonb_build_object('from', old.status, 'to', new.status));
  end if;
  return new;
end $$;

drop trigger if exists trg_student_touch on public.student_applications;
create trigger trg_student_touch before update on public.student_applications
  for each row execute function public.touch_and_audit();

drop trigger if exists trg_company_touch on public.company_applications;
create trigger trg_company_touch before update on public.company_applications
  for each row execute function public.touch_and_audit();

-- ---------- Row Level Security ----------
alter table public.organizations        enable row level security;
alter table public.staff                enable row level security;
alter table public.student_applications enable row level security;
alter table public.company_applications enable row level security;
alter table public.audit_log            enable row level security;

-- الزوار (anon) لا يملكون أي صلاحية مباشرة؛ الإدخال يتم من الخادم فقط.
revoke all on public.student_applications, public.company_applications,
              public.staff, public.organizations, public.audit_log from anon;

-- organizations
drop policy if exists org_read on public.organizations;
create policy org_read on public.organizations for select to authenticated using (public.is_staff());
drop policy if exists org_admin on public.organizations;
create policy org_admin on public.organizations for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- staff: كل عضو يرى نفسه، والمدير يرى ويدير الجميع
drop policy if exists staff_self on public.staff;
create policy staff_self on public.staff for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists staff_admin on public.staff;
create policy staff_admin on public.staff for all to authenticated
  using (public.current_role_name() = 'super_admin')
  with check (public.current_role_name() = 'super_admin');

-- student_applications
drop policy if exists students_read on public.student_applications;
create policy students_read on public.student_applications for select to authenticated using (
  public.current_role_name() in ('super_admin','admin','viewer')
  or (public.current_role_name() = 'university' and organization_id = public.current_org())
);
drop policy if exists students_update on public.student_applications;
create policy students_update on public.student_applications for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists students_delete on public.student_applications;
create policy students_delete on public.student_applications for delete to authenticated
  using (public.current_role_name() = 'super_admin');

-- company_applications (الجامعات لا ترى بيانات الشركات)
drop policy if exists companies_read on public.company_applications;
create policy companies_read on public.company_applications for select to authenticated
  using (public.current_role_name() in ('super_admin','admin','viewer'));
drop policy if exists companies_update on public.company_applications;
create policy companies_update on public.company_applications for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists companies_delete on public.company_applications;
create policy companies_delete on public.company_applications for delete to authenticated
  using (public.current_role_name() = 'super_admin');

-- audit_log
drop policy if exists audit_read on public.audit_log;
create policy audit_read on public.audit_log for select to authenticated using (public.is_admin());

grant select, update, delete on public.student_applications, public.company_applications to authenticated;
grant select on public.staff, public.organizations, public.audit_log to authenticated;
grant insert, update, delete on public.staff, public.organizations to authenticated;

-- الجهة الأساسية
insert into public.organizations (name, type)
select 'منصة تدريبنا', 'platform'
where not exists (select 1 from public.organizations where type = 'platform');

-- صلاحيات دور الخادم (يُستخدم فقط من الـ API لإدخال الطلبات)
grant usage on schema public to service_role, authenticated;
grant all on public.student_applications, public.company_applications,
             public.staff, public.organizations, public.audit_log to service_role;
grant usage on all sequences in schema public to service_role;

-- ---------- مواقع مراكز التدريب (اختيارية ومُدخلة من الجهة نفسها) ----------
alter table public.company_applications
  add column if not exists latitude  double precision check (latitude  between 16 and 33),
  add column if not exists longitude double precision check (longitude between 34 and 56);
create index if not exists company_apps_geo_idx on public.company_applications (status) where latitude is not null;
