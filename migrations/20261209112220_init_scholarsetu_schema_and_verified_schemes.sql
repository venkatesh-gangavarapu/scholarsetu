-- init scholarsetu schema and verified schemes
-- Managed by AWS Amplify Gen 3 (PostgreSQL 17 + PostgREST Data API + Better Auth + RLS)

-- 1. Verified NSP / AICTE Scholarship Catalog (public read-only reference table)
create table public.schemes (
  slug text primary key,
  name text not null,
  short_name text not null,
  ministry text not null,
  portal_name text not null default 'National Scholarship Portal (NSP)',
  official_url text not null,
  apply_url text not null,
  annual_benefit_label text not null,
  estimated_annual_value_inr integer not null check (estimated_annual_value_inr >= 0),
  income_cap_inr integer not null check (income_cap_inr > 0),
  academic_cycle text not null default '2026-27',
  last_verified_at date not null,
  rule_count integer not null default 4,
  created_at timestamptz not null default now()
);

alter table public.schemes enable row level security;

create policy "schemes_public_select" on public.schemes
  for select to anon, authenticated
  using (true);

grant select on public.schemes to anon, authenticated;

-- 2. Saved Non-PII Student Plans (owner-only via Better Auth + RLS)
create table public.student_plans (
  id bigint generated always as identity primary key,
  owner_id text not null default auth.uid() references auth."user"(id) on delete cascade,
  selected_scheme_slug text references public.schemes(slug) on delete set null,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'hi', 'mr', 'ta', 'te', 'bn')),
  profile_json jsonb not null default '{}'::jsonb,
  checklist_state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint student_plans_owner_unique unique (owner_id)
);

create index student_plans_owner_idx on public.student_plans (owner_id);

alter table public.student_plans enable row level security;

create policy "student_plans_select_own" on public.student_plans
  for select to authenticated
  using ((select auth.uid()) = owner_id);

create policy "student_plans_insert_own" on public.student_plans
  for insert to authenticated
  with check ((select auth.uid()) = owner_id);

create policy "student_plans_update_own" on public.student_plans
  for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "student_plans_delete_own" on public.student_plans
  for delete to authenticated
  using ((select auth.uid()) = owner_id);

grant select, insert, update, delete on public.student_plans to authenticated;

-- 3. Privacy-Preserving Anonymous Impact Funnel Events (insert-only for clients; aggregated via RPC)
create table public.impact_events (
  id bigint generated always as identity primary key,
  session_hash text not null check (char_length(session_hash) between 6 and 64),
  event_type text not null check (
    event_type in (
      'intake_completed',
      'matches_viewed',
      'preflight_passed',
      'checklist_completed',
      'parent_guide_generated',
      'nsp_link_clicked'
    )
  ),
  language text not null default 'en' check (language in ('en', 'hi', 'mr', 'ta', 'te', 'bn')),
  scheme_slug text references public.schemes(slug) on delete set null,
  created_at timestamptz not null default now()
);

create index impact_events_type_idx on public.impact_events (event_type);
create index impact_events_created_idx on public.impact_events (created_at desc);

alter table public.impact_events enable row level security;

create policy "impact_events_insert_anonymous" on public.impact_events
  for insert to anon, authenticated
  with check (char_length(session_hash) between 6 and 64);

-- Clients may only insert anonymous events, never read individual rows
grant insert on public.impact_events to anon, authenticated;

-- Public aggregate RPC returning only non-identifying counts
create or replace function public.get_impact_summary()
returns table (
  intake_completed bigint,
  matches_viewed bigint,
  preflight_passed bigint,
  checklist_completed bigint,
  parent_guide_generated bigint,
  nsp_link_clicked bigint,
  unique_sessions bigint,
  by_language jsonb
)
language sql
stable
security definer
set search_path = ''
as $$
  with counts as (
    select
      count(*) filter (where event_type = 'intake_completed') as intake_completed,
      count(*) filter (where event_type = 'matches_viewed') as matches_viewed,
      count(*) filter (where event_type = 'preflight_passed') as preflight_passed,
      count(*) filter (where event_type = 'checklist_completed') as checklist_completed,
      count(*) filter (where event_type = 'parent_guide_generated') as parent_guide_generated,
      count(*) filter (where event_type = 'nsp_link_clicked') as nsp_link_clicked,
      count(distinct session_hash) as unique_sessions
    from public.impact_events
  ),
  langs as (
    select coalesce(
      jsonb_object_agg(language, cnt),
      '{}'::jsonb
    ) as by_language
    from (
      select language, count(*) as cnt
      from public.impact_events
      group by language
    ) t
  )
  select
    counts.intake_completed,
    counts.matches_viewed,
    counts.preflight_passed,
    counts.checklist_completed,
    counts.parent_guide_generated,
    counts.nsp_link_clicked,
    counts.unique_sessions,
    langs.by_language
  from counts, langs;
$$;

revoke execute on function public.get_impact_summary() from public;
grant execute on function public.get_impact_summary() to anon, authenticated;

-- 4. Reference Seed: 10 Verified Official NSP / AICTE Central Schemes
insert into public.schemes (
  slug, name, short_name, ministry, portal_name, official_url, apply_url,
  annual_benefit_label, estimated_annual_value_inr, income_cap_inr,
  academic_cycle, last_verified_at, rule_count
) values
  (
    'pm-usp-csss',
    'PM-USP Central Sector Scheme of Scholarship for College & University Students (CSSS)',
    'PM-USP CSSS (Central Sector)',
    'Ministry of Education (Dept. of Higher Education)',
    'National Scholarship Portal (NSP)',
    'https://scholarships.gov.in/All-Scholarships',
    'https://scholarships.gov.in/',
    '₹12,000/yr (UG Yrs 1–3) · ₹20,000/yr (Yr 4–5/PG)',
    12000, 450000, '2026-27', '2026-12-09', 4
  ),
  (
    'aicte-pragati-girls',
    'AICTE Pragati Scholarship Scheme for Girl Students',
    'AICTE Pragati (Girls in Tech)',
    'All India Council for Technical Education (AICTE)',
    'National Scholarship Portal (NSP)',
    'https://www.aicte-india.org/schemes/students-development-schemes/Pragati',
    'https://scholarships.gov.in/',
    '₹50,000/year (lump sum for fees, books & laptop)',
    50000, 800000, '2026-27', '2026-12-09', 4
  ),
  (
    'aicte-saksham-disability',
    'AICTE Saksham Scholarship Scheme for Differently-Abled Students',
    'AICTE Saksham (PwD in Tech)',
    'All India Council for Technical Education (AICTE)',
    'National Scholarship Portal (NSP)',
    'https://www.aicte-india.org/schemes/students-development-schemes/Saksham',
    'https://scholarships.gov.in/',
    '₹50,000/year for technical education & assistive tools',
    50000, 800000, '2026-27', '2026-12-09', 4
  ),
  (
    'aicte-swanath',
    'AICTE Swanath Scholarship Scheme',
    'AICTE Swanath (Orphan / Martyr Wards)',
    'All India Council for Technical Education (AICTE)',
    'National Scholarship Portal (NSP)',
    'https://www.aicte-india.org/schemes/students-development-schemes/Swanath',
    'https://scholarships.gov.in/',
    '₹50,000/year for technical degree/diploma students',
    50000, 800000, '2026-27', '2026-12-09', 4
  ),
  (
    'post-matric-sc',
    'Post-Matric Scholarship for Scheduled Caste (SC) Students',
    'Post-Matric SC Scholarship',
    'Ministry of Social Justice & Empowerment',
    'National Scholarship Portal (NSP) / State DBT Integration',
    'https://scholarships.gov.in/All-Scholarships',
    'https://scholarships.gov.in/',
    'Compulsory Tuition Fees + Academic Allowance (₹2,500–₹13,500/yr)',
    18000, 250000, '2026-27', '2026-12-09', 4
  ),
  (
    'post-matric-st',
    'Post-Matric Scholarship for Scheduled Tribe (ST) Students',
    'Post-Matric ST Scholarship',
    'Ministry of Tribal Affairs',
    'National Scholarship Portal (NSP) / State Integration',
    'https://scholarships.gov.in/All-Scholarships',
    'https://scholarships.gov.in/',
    'Compulsory Tuition Fees + Maintenance Allowance (Day/Hosteller)',
    18000, 250000, '2026-27', '2026-12-09', 4
  ),
  (
    'pm-yasasvi-school',
    'PM-YASASVI Top Class School Education (OBC, EBC & DNT)',
    'PM-YASASVI Top Class School',
    'Ministry of Social Justice & Empowerment',
    'National Scholarship Portal (NSP)',
    'https://scholarships.gov.in/All-Scholarships',
    'https://scholarships.gov.in/',
    'Up to ₹1,25,000/year (Class 11–12 tuition & hostel)',
    125000, 250000, '2026-27', '2026-12-09', 4
  ),
  (
    'pm-yasasvi-college',
    'PM-YASASVI Top Class College Education (OBC, EBC & DNT)',
    'PM-YASASVI Top Class College',
    'Ministry of Social Justice & Empowerment',
    'National Scholarship Portal (NSP)',
    'https://scholarships.gov.in/All-Scholarships',
    'https://scholarships.gov.in/',
    'Full Tuition (up to ₹2L/yr cap) + Living, Books & Laptop Allowance',
    100000, 250000, '2026-27', '2026-12-09', 4
  ),
  (
    'top-class-sc',
    'Central Sector Scholarship of Top Class Education for SC Students',
    'Top Class Education (SC)',
    'Ministry of Social Justice & Empowerment',
    'National Scholarship Portal (NSP)',
    'https://scholarships.gov.in/All-Scholarships',
    'https://scholarships.gov.in/',
    'Full Tuition (up to ₹2L/yr) + ₹3,000/mo Living + Laptop Grant',
    120000, 800000, '2026-27', '2026-12-09', 4
  ),
  (
    'ishan-uday-ner',
    'Ishan Uday — Special Scholarship Scheme for North Eastern Region (NER)',
    'Ishan Uday (North East Region)',
    'University Grants Commission (UGC) / Ministry of Education',
    'National Scholarship Portal (NSP)',
    'https://scholarships.gov.in/All-Scholarships',
    'https://scholarships.gov.in/',
    '₹8,000/month (₹96,000/year for full cycle)',
    80000, 450000, '2026-27', '2026-12-09', 4
  )
on conflict (slug) do nothing;
