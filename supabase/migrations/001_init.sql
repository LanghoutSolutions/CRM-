-- CRM initial schema
-- Multi-tenant: every row is scoped to an organization and protected by RLS.

create extension if not exists pgcrypto;

create table organizations (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  slug text unique not null,
  plan text default 'free' check (plan in ('free','pro')),
  created_at timestamptz default now()
);

create table profiles (
  id uuid references auth.users on delete cascade primary key,
  organization_id uuid references organizations(id) on delete cascade,
  name text not null,
  email text not null,
  role text default 'member' check (role in ('owner','member')),
  -- New members must be approved by an owner before they can use the app.
  -- Owners (and the bootstrap first user) are approved on creation.
  approved boolean not null default false,
  created_at timestamptz default now()
);

create table leads (
  id uuid default gen_random_uuid() primary key,
  organization_id uuid references organizations(id) on delete cascade not null,
  company text not null,
  name text,
  location text,
  phone text,
  email text,
  has_website boolean default false,
  industry text,
  stage text not null default 'new'
    check (stage in ('new','contacted','qualified','proposal','won','lost')),
  contact_status text,
  classification text check (classification in ('A','B','C')),
  loss_reason text check (loss_reason in
    ('te_duur','concurrent','geen_interesse','geen_reactie','verkeerd_moment','geen_budget','anders')),
  assigned_to uuid references profiles(id) on delete set null,
  value numeric default 0,
  source text,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table customers (
  id uuid default gen_random_uuid() primary key,
  organization_id uuid references organizations(id) on delete cascade not null,
  name text not null,
  company text,
  location text,
  email text,
  phone text,
  address text,
  customer_since date,
  notes text,
  created_at timestamptz default now()
);

create table agenda_items (
  id uuid default gen_random_uuid() primary key,
  organization_id uuid references organizations(id) on delete cascade not null,
  lead_id uuid references leads(id) on delete cascade,
  assigned_to uuid references profiles(id) on delete set null,
  created_by uuid references profiles(id) on delete set null,
  type text not null check (type in ('bellen','email','bezoek','vergadering','overig')),
  planned_at timestamptz not null,
  notes text,
  completed_at timestamptz,
  created_at timestamptz default now()
);

create table activities (
  id uuid default gen_random_uuid() primary key,
  organization_id uuid references organizations(id) on delete cascade not null,
  user_id uuid references profiles(id) on delete set null,
  action text not null,
  entity_type text not null check (entity_type in ('lead','customer','agenda_item')),
  entity_id uuid not null,
  entity_name text,
  metadata jsonb,
  created_at timestamptz default now()
);

create table invitations (
  id uuid default gen_random_uuid() primary key,
  organization_id uuid references organizations(id) on delete cascade not null,
  email text not null,
  token text unique not null default encode(gen_random_bytes(32), 'hex'),
  invited_by uuid references profiles(id) on delete set null,
  accepted_at timestamptz,
  expires_at timestamptz default (now() + interval '7 days'),
  created_at timestamptz default now()
);

-- Keep leads.updated_at fresh
create or replace function update_updated_at()
returns trigger as $f$ begin new.updated_at = now(); return new; end; $f$ language plpgsql;
create trigger leads_updated_at before update on leads for each row execute procedure update_updated_at();

-- Current user's organisation, used by every RLS policy.
-- SECURITY DEFINER is essential: this function reads `profiles`, which is itself
-- protected by an RLS policy that calls this function. Without SECURITY DEFINER
-- that read re-triggers the policy and recurses infinitely ("stack depth limit
-- exceeded", code 54001). As a definer function owned by the table owner it
-- bypasses RLS on `profiles`, breaking the cycle.
create or replace function my_org_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $f$ select organization_id from profiles where id = auth.uid() $f$;

-- Enable RLS
alter table organizations enable row level security;
alter table profiles enable row level security;
alter table leads enable row level security;
alter table customers enable row level security;
alter table agenda_items enable row level security;
alter table activities enable row level security;
alter table invitations enable row level security;

-- Org-scoped policies
create policy "org" on profiles for all using (organization_id = my_org_id());
create policy "org" on leads for all using (organization_id = my_org_id());
create policy "org" on customers for all using (organization_id = my_org_id());
create policy "org" on agenda_items for all using (organization_id = my_org_id());
create policy "org" on activities for all using (organization_id = my_org_id());
create policy "org" on invitations for all using (organization_id = my_org_id());

-- Organizations: members may read (and update) their own org row
create policy "org_select" on organizations for select using (id = my_org_id());
create policy "org_update" on organizations for update using (id = my_org_id());

-- Helpful indexes
create index leads_org_stage_idx on leads (organization_id, stage);
create index leads_org_created_idx on leads (organization_id, created_at);
create index agenda_org_planned_idx on agenda_items (organization_id, planned_at);
create index activities_org_created_idx on activities (organization_id, created_at desc);
