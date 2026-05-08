CREATE TABLE public.button_clicks (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  button_id text NOT NULL,
  button_label text,
  location text,
  page_path text,
  session_id text,
  fbp text,
  user_agent text,
  referrer text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX idx_button_clicks_button_id ON public.button_clicks(button_id);
CREATE INDEX idx_button_clicks_created_at ON public.button_clicks(created_at DESC);

ALTER TABLE public.button_clicks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert button clicks"
ON public.button_clicks
FOR INSERT
TO anon, authenticated
WITH CHECK (
  char_length(button_id) > 0 AND char_length(button_id) <= 64
  AND (button_label IS NULL OR char_length(button_label) <= 200)
  AND (location IS NULL OR char_length(location) <= 64)
  AND (page_path IS NULL OR char_length(page_path) <= 512)
  AND (session_id IS NULL OR char_length(session_id) <= 128)
  AND (fbp IS NULL OR char_length(fbp) <= 256)
  AND (user_agent IS NULL OR char_length(user_agent) <= 512)
  AND (referrer IS NULL OR char_length(referrer) <= 2048)
);

CREATE POLICY "Authenticated users can view all clicks"
ON public.button_clicks
FOR SELECT
TO authenticated
USING (true);