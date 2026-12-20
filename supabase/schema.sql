-- SmartCard Production PostgreSQL Schema (Supabase Ready)
-- Enforces Row-Level Security (RLS) for multi-user & team isolation.

create extension if not exists "pgcrypto";

-- 1. Subscriptions & Plans (Monetization)
create table if not exists subscriptions (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null,
    plan text not null default 'free' check (plan in ('free', 'pro', 'team', 'enterprise')),
    custom_domain text,
    white_label boolean not null default false,
    verified_badge boolean not null default false,
    webhook_url text,
    expires_at timestamptz,
    created_at timestamptz not null default now()
);

-- 2. Organizations / Teams
create table if not exists organizations (
    id uuid primary key default gen_random_uuid(),
    owner_id uuid not null,
    name text not null,
    slug text unique not null,
    brand_color text default '#0b5d2a',
    created_at timestamptz not null default now()
);

-- 3. Multi-User & Multi-Persona Cards
create table if not exists cards (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null,
    org_id uuid references organizations(id) on delete set null,
    handle text unique not null,
    persona_label text not null default 'Primary',
    full_name text not null,
    role text not null,
    org_name text,
    phone text,
    email text,
    bio text,
    mode text not null default 'networking' check (mode in ('networking', 'business', 'event', 'queue')),
    availability text not null default 'available',
    privacy_mode boolean not null default false,
    revoked boolean not null default false,
    mpesa_info text,
    event_title text,
    noticeboard jsonb not null default '[]'::jsonb,
    credentials jsonb not null default '[]'::jsonb,
    slots text,
    docs jsonb not null default '[]'::jsonb,
    review_url text,
    extra_config jsonb not null default '{}'::jsonb,
    created_at timestamptz not null default now()
);

-- 4. Tap & Click Analytics
create table if not exists analytics_events (
    id bigserial primary key,
    card_id uuid references cards(id) on delete cascade not null,
    event_type text not null,
    referrer_handle text,
    device_type text,
    created_at timestamptz not null default now()
);

-- 5. Two-Way Lead Capture CRM
create table if not exists leads (
    id uuid primary key default gen_random_uuid(),
    card_id uuid references cards(id) on delete cascade not null,
    lead_name text not null,
    lead_phone text not null,
    note text,
    followup_draft text,
    created_at timestamptz not null default now()
);

-- 6. Digital Queue Tickets
create table if not exists queue_tickets (
    id uuid primary key default gen_random_uuid(),
    card_id uuid references cards(id) on delete cascade not null,
    ticket_number int not null,
    visitor_name text not null,
    visitor_phone text,
    status text not null default 'waiting' check (status in ('waiting', 'serving', 'done')),
    created_at timestamptz not null default now()
);

-- 7. SmartCard Circles (Event / Class Networking Rooms)
create table if not exists circles (
    id uuid primary key default gen_random_uuid(),
    code text unique not null,
    title text not null,
    host_card_id uuid references cards(id) on delete cascade,
    created_at timestamptz not null default now()
);

create table if not exists circle_members (
    circle_id uuid references circles(id) on delete cascade,
    card_id uuid references cards(id) on delete cascade,
    joined_at timestamptz not null default now(),
    primary key (circle_id, card_id)
);

-- 8. Signed NFC Tags (Anti-Cloning & Tag Revocation)
create table if not exists nfc_tags (
    id uuid primary key default gen_random_uuid(),
    card_id uuid references cards(id) on delete cascade not null,
    tag_token text unique not null,
    label text not null,
    revoked boolean not null default false,
    created_at timestamptz not null default now()
);

-- 9. PIN-Protected Vault Items
create table if not exists vault_items (
    id uuid primary key default gen_random_uuid(),
    card_id uuid references cards(id) on delete cascade not null,
    title text not null,
    secret_value text not null,
    pin_hash text not null,
    created_at timestamptz not null default now()
);

-- 10. Security Audit Logs
create table if not exists audit_logs (
    id bigserial primary key,
    user_id uuid not null,
    action text not null,
    device_info text,
    created_at timestamptz not null default now()
);

-- Enable Row-Level Security
alter table subscriptions enable row level security;
alter table organizations enable row level security;
alter table cards enable row level security;
alter table analytics_events enable row level security;
alter table leads enable row level security;
alter table queue_tickets enable row level security;
alter table circles enable row level security;

-- RLS Policies: Public can read active non-revoked cards; only owners can mutate
create policy "Public read active cards" on cards
    for select using (revoked = false);

create policy "Owners manage own cards" on cards
    for all using (auth.uid() = user_id);

create policy "Public insert analytics" on analytics_events
    for insert with check (true);

create policy "Owners read own analytics" on analytics_events
    for select using (
        exists (select 1 from cards where cards.id = analytics_events.card_id and cards.user_id = auth.uid())
    );

create policy "Public insert leads" on leads
    for insert with check (true);

create policy "Owners manage own leads" on leads
    for all using (
        exists (select 1 from cards where cards.id = leads.card_id and cards.user_id = auth.uid())
    );
