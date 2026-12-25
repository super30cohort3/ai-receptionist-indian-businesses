create table if not exists registrations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  full_name text not null, business_name text not null, mobile text not null,
  email text not null, category text not null, city text not null, language text not null
);
alter table registrations enable row level security; -- no public access; only the server writes
alter table registrations add column if not exists details jsonb;
