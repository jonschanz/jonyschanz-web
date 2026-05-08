-- Add country column to button_clicks and video_events
ALTER TABLE public.button_clicks ADD COLUMN IF NOT EXISTS country text;
ALTER TABLE public.video_events ADD COLUMN IF NOT EXISTS country text;

-- Replace insert policies to include validation for country (<=8 chars)
DROP POLICY IF EXISTS "Anyone can insert button clicks" ON public.button_clicks;
CREATE POLICY "Anyone can insert button clicks"
ON public.button_clicks
FOR INSERT
TO anon, authenticated
WITH CHECK (
  (char_length(button_id) > 0) AND (char_length(button_id) <= 64)
  AND ((button_label IS NULL) OR (char_length(button_label) <= 200))
  AND ((location IS NULL) OR (char_length(location) <= 64))
  AND ((page_path IS NULL) OR (char_length(page_path) <= 512))
  AND ((session_id IS NULL) OR (char_length(session_id) <= 128))
  AND ((fbp IS NULL) OR (char_length(fbp) <= 256))
  AND ((user_agent IS NULL) OR (char_length(user_agent) <= 512))
  AND ((referrer IS NULL) OR (char_length(referrer) <= 2048))
  AND ((country IS NULL) OR (char_length(country) <= 8))
);

DROP POLICY IF EXISTS "Anyone can insert video events" ON public.video_events;
CREATE POLICY "Anyone can insert video events"
ON public.video_events
FOR INSERT
TO anon, authenticated
WITH CHECK (
  (char_length(event_type) > 0) AND (char_length(event_type) <= 64)
  AND ((video_id IS NULL) OR (char_length(video_id) <= 128))
  AND ((video_time_seconds IS NULL) OR ((video_time_seconds >= 0) AND (video_time_seconds <= 86400)))
  AND ((page_path IS NULL) OR (char_length(page_path) <= 512))
  AND ((session_id IS NULL) OR (char_length(session_id) <= 128))
  AND ((user_agent IS NULL) OR (char_length(user_agent) <= 512))
  AND ((referrer IS NULL) OR (char_length(referrer) <= 2048))
  AND ((country IS NULL) OR (char_length(country) <= 8))
);