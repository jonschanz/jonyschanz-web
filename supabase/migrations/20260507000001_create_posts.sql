create table public.posts (
  id           uuid        primary key default gen_random_uuid(),
  title        text        not null,
  slug         text        not null unique,
  excerpt      text,
  content      text        not null default '',
  cover_url    text,
  tags         text[]      default '{}',
  published    boolean     not null default false,
  published_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

alter table public.posts enable row level security;

create policy "Public can read published posts"
  on public.posts for select
  using (published = true);

create policy "Authenticated users can manage posts"
  on public.posts for all
  to authenticated
  using (true)
  with check (true);
