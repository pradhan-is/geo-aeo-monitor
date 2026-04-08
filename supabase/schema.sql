-- ─────────────────────────────────────────────────────────────────────────────
-- geo-aeo-monitor — Brand Intelligence — Supabase Schema
-- Run this in Supabase SQL Editor (Database → SQL Editor → New query)
-- ─────────────────────────────────────────────────────────────────────────────

-- Enable pgcrypto for gen_random_uuid() on older Supabase projects
create extension if not exists "pgcrypto";

-- Auto-update updated_at on every row change (shared by all tables)
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;


-- ── organizations ────────────────────────────────────────────────────────────
-- One row per organisation. Settings are stored as JSONB so new config fields
-- can be added without schema migrations. Each org gets a unique secret key
-- (format: bmi_<base64url-24-bytes>) that acts as both identifier and auth token.
--
-- Uniqueness:
--   secret_key  — enforced by UNIQUE constraint (collision probability ≈ 0)
--   name        — enforced by unique index on lower(name) (case-insensitive)

create table if not exists organizations (
  id          uuid        primary key default gen_random_uuid(),
  name        text        not null,
  secret_key  text        not null,
  -- JSONB settings bag — schema-free, versioned via settings->>'version'.
  -- Current structure (v1):
  --   { version, brandName, brandDescription, geoGoals,
  --     monitoredDomains[], searchTerms[], monitoringPeriodDays,
  --     sitemapUrl, maxPages, keys{} }
  settings    jsonb       not null default '{"version":1}',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),

  constraint organizations_secret_key_unique unique (secret_key)
);

-- Case-insensitive org name uniqueness
create unique index if not exists organizations_name_lower_idx
  on organizations (lower(name));

create trigger organizations_updated_at
  before update on organizations
  for each row execute procedure set_updated_at();

alter table organizations enable row level security;
-- No public policies — all access via API routes using Secret key.


-- ── brand_configs ─────────────────────────────────────────────────────────────
-- One row per brand monitoring configuration.
-- The config ID is stored in the client's localStorage and sent with every
-- API request so the server can associate syncs with the right config.

create table if not exists brand_configs (
  id                    uuid primary key default gen_random_uuid(),
  brand_name            text        not null,
  brand_description     text,
  geo_goals             text,
  monitored_domains     text[]      not null default '{}',
  search_terms          text[]      not null default '{}',
  monitoring_period_days integer    not null default 90 check (monitoring_period_days between 30 and 90),
  sitemap_url           text,
  max_pages             integer     default 50,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create trigger brand_configs_updated_at
  before update on brand_configs
  for each row execute procedure set_updated_at();


-- ── brand_syncs ───────────────────────────────────────────────────────────────
-- One row per "Sync Now" run. Stores the full aggregated analytics blob
-- and a pointer to the individual mentions.

create table if not exists brand_syncs (
  id             uuid        primary key default gen_random_uuid(),
  config_id      uuid        not null references brand_configs(id) on delete cascade,
  period_days    integer     not null,
  mention_count  integer     not null default 0,
  analytics      jsonb       not null default '{}',
  errors         jsonb       not null default '[]',
  synced_at      timestamptz not null default now()
);

create index if not exists brand_syncs_config_id_synced_at
  on brand_syncs(config_id, synced_at desc);


-- ── brand_mentions ────────────────────────────────────────────────────────────
-- Individual mentions collected in a sync run.
-- Supports two write paths:
--   config-based : config_id + sync_id set, org_id null (legacy)
--   org-based    : org_id set, config_id + sync_id null (current)
-- URL deduplication is enforced per-config or per-org via partial unique indexes.

create table if not exists brand_mentions (
  id             uuid        primary key default gen_random_uuid(),
  org_id         uuid        references organizations(id)  on delete cascade,
  config_id      uuid        references brand_configs(id)  on delete cascade,
  sync_id        uuid        references brand_syncs(id)    on delete cascade,
  connector_key  text,
  source_name    text,
  channel        text,
  title          text,
  url            text        not null,
  snippet        text,
  author         text,
  sentiment      text        check (sentiment in ('positive','neutral','negative')),
  published_at   bigint,                     -- unix timestamp
  reach          integer,
  matched_query  text,
  matched_domain text,
  created_at     timestamptz not null default now(),

  -- At least one of org_id or config_id must be set
  constraint brand_mentions_owner_required check (org_id is not null or config_id is not null)
);

-- Deduplication: one URL per org (org-based path)
create unique index if not exists brand_mentions_org_url
  on brand_mentions(org_id, url) where org_id is not null;

-- Deduplication: one URL per config (config-based legacy path)
create unique index if not exists brand_mentions_config_url
  on brand_mentions(config_id, url) where config_id is not null;

create index if not exists brand_mentions_config_id_published
  on brand_mentions(config_id, published_at desc) where config_id is not null;

create index if not exists brand_mentions_config_id_sync_id
  on brand_mentions(config_id, sync_id) where config_id is not null;

create index if not exists brand_mentions_org_id_published
  on brand_mentions(org_id, published_at desc) where org_id is not null;

create index if not exists brand_mentions_channel
  on brand_mentions(coalesce(org_id, config_id), channel);

create index if not exists brand_mentions_sentiment
  on brand_mentions(config_id, sentiment);


-- ─────────────────────────────────────────────────────────────────────────────
-- Row Level Security
-- All write access goes through API routes (service role key → bypasses RLS).
-- Direct browser reads are disabled — the anon key has no SELECT either.
-- Unlock individual tables here if you add client-side reads later.
-- ─────────────────────────────────────────────────────────────────────────────

alter table brand_configs  enable row level security;
alter table brand_syncs    enable row level security;
alter table brand_mentions enable row level security;

-- No policies → Publishable key (browser) cannot read or write directly.
-- Secret key always bypasses RLS regardless.


-- ── brand_cache ───────────────────────────────────────────────────────────────
-- One row per (org_id, result_type, cache_key). Stores the full API response as
-- JSONB for cache-first data retrieval. Upserted on every successful external fetch.
--
-- result_type  : 'mentions' | 'geo' | 'probes' | 'serp'
-- cache_key    : 'default' for single-variant types
-- TTL defaults : mentions=6h, geo=24h, probes=12h, serp=12h
--
-- Query pattern: WHERE org_id=? AND result_type=? AND cache_key=? AND expires_at > now()
-- If fresh row exists → return payload, skip external API call.
-- If expired or missing → call external API, upsert row.

create table if not exists brand_cache (
  id          uuid        primary key default gen_random_uuid(),
  org_id      uuid        not null references organizations(id) on delete cascade,
  result_type text        not null,
  cache_key   text        not null default 'default',
  payload     jsonb       not null,
  fetched_at  timestamptz not null default now(),
  expires_at  timestamptz not null,

  constraint brand_cache_org_type_key unique (org_id, result_type, cache_key)
);

create index if not exists brand_cache_lookup_idx
  on brand_cache(org_id, result_type, cache_key, expires_at);

alter table brand_cache enable row level security;
-- No public policies — all access via API routes using Secret key.


-- ── brand_geo_pages ───────────────────────────────────────────────────────────
-- One row per (org_id, url). Upserted on every GEO audit run.
-- Stores the most recent score and signals for each crawled page.
-- Deduplicates naturally — re-auditing a URL updates the row in-place.

create table if not exists brand_geo_pages (
  id              uuid        primary key default gen_random_uuid(),
  org_id          uuid        not null references organizations(id) on delete cascade,
  url             text        not null,
  title           text,
  geo_score       integer     not null default 0,
  signals         jsonb       not null default '{}',
  strengths       jsonb       not null default '[]',
  weaknesses      jsonb       not null default '[]',
  category        text,
  word_count      integer     not null default 0,
  content_preview text,
  audited_at      timestamptz not null default now(),

  constraint brand_geo_pages_org_url unique (org_id, url)
);

create index if not exists brand_geo_pages_org_score
  on brand_geo_pages(org_id, geo_score desc);

alter table brand_geo_pages enable row level security;
-- No public policies — all access via API routes using Secret key.


-- ── brand_probe_runs ──────────────────────────────────────────────────────────
-- One row per (org_id, run_date). Upserted if re-run on the same calendar day.
-- Accumulates over time to produce a citation-rate trend for AI chatbot coverage.

create table if not exists brand_probe_runs (
  id             uuid         primary key default gen_random_uuid(),
  org_id         uuid         not null references organizations(id) on delete cascade,
  run_date       date         not null default current_date,
  results        jsonb        not null default '[]',
  cited_count    integer      not null default 0,
  total_count    integer      not null default 0,
  citation_rate  numeric(5,2) not null default 0,
  brand_name     text,
  created_at     timestamptz  not null default now(),

  constraint brand_probe_runs_org_date unique (org_id, run_date)
);

create index if not exists brand_probe_runs_org_date_idx
  on brand_probe_runs(org_id, run_date desc);

alter table brand_probe_runs enable row level security;
-- No public policies — all access via API routes using Secret key.


-- ── brand_serp_runs ───────────────────────────────────────────────────────────
-- One row per (org_id, run_date). Upserted if re-run on the same calendar day.
-- Accumulates over time to produce mention-count and AI-overview trends for SERP.
-- _raw fields are stripped before storage to keep payload sizes manageable.

create table if not exists brand_serp_runs (
  id                uuid        primary key default gen_random_uuid(),
  org_id            uuid        not null references organizations(id) on delete cascade,
  run_date          date        not null default current_date,
  terms             jsonb       not null default '[]',
  mention_count     integer     not null default 0,
  ai_overview_count integer     not null default 0,
  search_terms      text[]      not null default '{}',
  created_at        timestamptz not null default now(),

  constraint brand_serp_runs_org_date unique (org_id, run_date)
);

create index if not exists brand_serp_runs_org_date_idx
  on brand_serp_runs(org_id, run_date desc);

alter table brand_serp_runs enable row level security;
-- No public policies — all access via API routes using Secret key.

-- ── brand_geo_pages ───────────────────────────────────────────────────────────                                              
  create table if not exists brand_geo_pages (                                                                                   
    id              uuid        primary key default gen_random_uuid(),                                                           
    org_id          uuid        not null references organizations(id) on delete cascade,                                         
    url             text        not null,                                                                                        
    title           text,                                                                                                        
    geo_score       integer     not null default 0,            
    signals         jsonb       not null default '{}',                                                                           
    strengths       jsonb       not null default '[]',                                                                           
    weaknesses      jsonb       not null default '[]',
    category        text,                                                                                                        
    word_count      integer     not null default 0,            
    content_preview text,
    audited_at      timestamptz not null default now(),                                                                          
   
    constraint brand_geo_pages_org_url unique (org_id, url)                                                                      
  );                                                           
                                                                                                                                 
  create index if not exists brand_geo_pages_org_score         
    on brand_geo_pages(org_id, geo_score desc);
                                                                                                                                 
  alter table brand_geo_pages enable row level security;
                                                                                                                                 
                                                                                                                                 
  -- ── brand_probe_runs ──────────────────────────────────────────────────────────
  create table if not exists brand_probe_runs (                                                                                  
    id             uuid         primary key default gen_random_uuid(),
    org_id         uuid         not null references organizations(id) on delete cascade,
    run_date       date         not null default current_date,
    results        jsonb        not null default '[]',                                                                           
    cited_count    integer      not null default 0,
    total_count    integer      not null default 0,                                                                              
    citation_rate  numeric(5,2) not null default 0,                                                                              
    brand_name     text,
    created_at     timestamptz  not null default now(),                                                                          
                                                               
    constraint brand_probe_runs_org_date unique (org_id, run_date)                                                               
  );
                                                                                                                                 
  create index if not exists brand_probe_runs_org_date_idx     
    on brand_probe_runs(org_id, run_date desc);
                                                                                                                                 
  alter table brand_probe_runs enable row level security;
                                                                                                                                 
                                                               
  -- ── brand_serp_runs ───────────────────────────────────────────────────────────
  create table if not exists brand_serp_runs (
    id                uuid        primary key default gen_random_uuid(),
    org_id            uuid        not null references organizations(id) on delete cascade,                                       
    run_date          date        not null default current_date,
    terms             jsonb       not null default '[]',                                                                         
    mention_count     integer     not null default 0,          
    ai_overview_count integer     not null default 0,                                                                            
    search_terms      text[]      not null default '{}',       
    created_at        timestamptz not null default now(),                                                                        
   
    constraint brand_serp_runs_org_date unique (org_id, run_date)                                                                
  );                                                           
                                                                                                                                 
  create index if not exists brand_serp_runs_org_date_idx
    on brand_serp_runs(org_id, run_date desc);                                                                                   
                                                               
  alter table brand_serp_runs enable row level security;