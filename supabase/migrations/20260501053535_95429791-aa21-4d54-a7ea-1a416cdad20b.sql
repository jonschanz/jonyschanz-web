create table public.video_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  video_id text,
  video_time_seconds numeric,
  page_path text,
  session_id text,
  user_agent text,
  referrer text,
  created_at timestamptz not null default now()
);

alter table public.video_events enable row level security;

create policy "Anyone can insert video events"
on public.video_events
for insert
to anon, authenticated
with check (
  char_length(event_type) > 0
  and char_length(event_type) <= 64
  and (video_id is null or char_length(video_id) <= 128)
  and (video_time_seconds is null or (video_time_seconds >= 0 and video_time_seconds <= 86400))
  and (page_path is null or char_length(page_path) <= 512)
  and (session_id is null or char_length(session_id) <= 128)
  and (user_agent is null or char_length(user_agent) <= 512)
  and (referrer is null or char_length(referrer) <= 2048)
);

create policy "Authenticated users can view video events"
on public.video_events
for select
to authenticated
using (true);

create index video_events_event_type_created_at_idx
  on public.video_events (event_type, created_at desc);
create index video_events_video_id_idx
  on public.video_events (video_id);