-- add explanation cache table and rpc
-- Stores grounded Amazon Bedrock explanations keyed by deterministic rule-evaluation hash.
-- Browser clients (anon/authenticated) have read-only access; only server-side IAM SigV4
-- (service_role via amplifygen3:Connect) writes cache rows, preventing cache poisoning.

create table public.explanation_cache (
  cache_key text primary key check (char_length(cache_key) between 16 and 128),
  scheme_slug text not null references public.schemes(slug) on delete cascade,
  language text not null check (language in ('en', 'hi', 'mr', 'ta', 'te', 'bn')),
  overall_status text not null check (
    overall_status in ('LIKELY_ELIGIBLE', 'NEEDS_INFO', 'NOT_ELIGIBLE')
  ),
  model_id text not null,
  plain_language_summary text not null,
  what_is_unknown text not null,
  parent_voice_script text not null,
  hit_count integer not null default 1 check (hit_count >= 1),
  created_at timestamptz not null default now(),
  last_hit_at timestamptz not null default now()
);

create index explanation_cache_scheme_idx
  on public.explanation_cache (scheme_slug, language);

alter table public.explanation_cache enable row level security;

create policy "explanation_cache_public_select" on public.explanation_cache
  for select to anon, authenticated
  using (true);

-- Strictly read-only for clients; writes occur only via SigV4 service_role on the server
grant select on public.explanation_cache to anon, authenticated;

-- Public aggregate RPC for /impact cost-optimization metrics
create or replace function public.get_cache_summary()
returns table (
  cached_entries bigint,
  total_hits bigint
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    count(*)::bigint as cached_entries,
    coalesce(sum(hit_count), 0)::bigint as total_hits
  from public.explanation_cache;
$$;

revoke execute on function public.get_cache_summary() from public;
grant execute on function public.get_cache_summary() to anon, authenticated;
