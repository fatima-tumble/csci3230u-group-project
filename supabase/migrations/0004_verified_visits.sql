alter table public.visits add column if not exists verified boolean not null default false;
