-- Tabla nueva: meta_ads_demographics (breakdowns)
CREATE TABLE IF NOT EXISTS public.meta_ads_demographics (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  date_start date NOT NULL,
  ad_id text NOT NULL,
  ad_name text,
  campaign_id text,
  campaign_name text,
  age text,                       -- e.g. "25-34"
  gender text,                    -- "male" | "female" | "unknown"
  country text,                   -- ISO-2 code from Meta breakdown
  device_platform text,           -- "mobile_app" | "mobile_web" | "desktop" | etc.
  spend numeric DEFAULT 0,
  impressions bigint DEFAULT 0,
  clicks bigint DEFAULT 0,
  ctr numeric DEFAULT 0,
  conversions numeric DEFAULT 0,
  conversion_value numeric DEFAULT 0,
  roas numeric DEFAULT 0,
  cost_per_conversion numeric DEFAULT 0,
  raw jsonb,
  synced_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Índice único para upsert
CREATE UNIQUE INDEX IF NOT EXISTS meta_ads_demographics_unique_idx
  ON public.meta_ads_demographics (
    user_id, date_start, ad_id,
    COALESCE(age, ''),
    COALESCE(gender, ''),
    COALESCE(country, ''),
    COALESCE(device_platform, '')
  );

CREATE INDEX IF NOT EXISTS meta_ads_demographics_user_date_idx
  ON public.meta_ads_demographics (user_id, date_start);

ALTER TABLE public.meta_ads_demographics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners can view own demographics"
  ON public.meta_ads_demographics
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Owners can insert own demographics"
  ON public.meta_ads_demographics
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Owners can update own demographics"
  ON public.meta_ads_demographics
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Owners can delete own demographics"
  ON public.meta_ads_demographics
  FOR DELETE TO authenticated
  USING (auth.uid() = user_id);

-- Tabla nueva: page_visits
CREATE TABLE IF NOT EXISTS public.page_visits (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id text,
  page_path text,
  country text,
  device text,                    -- "mobile" | "tablet" | "desktop"
  user_agent text,
  referrer text,
  fbp text,
  fbc text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS page_visits_created_at_idx
  ON public.page_visits (created_at DESC);
CREATE INDEX IF NOT EXISTS page_visits_session_idx
  ON public.page_visits (session_id);

ALTER TABLE public.page_visits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert page visits"
  ON public.page_visits
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    ((session_id IS NULL) OR (char_length(session_id) <= 128))
    AND ((page_path IS NULL) OR (char_length(page_path) <= 512))
    AND ((country IS NULL) OR (char_length(country) <= 8))
    AND ((device IS NULL) OR (char_length(device) <= 16))
    AND ((user_agent IS NULL) OR (char_length(user_agent) <= 512))
    AND ((referrer IS NULL) OR (char_length(referrer) <= 2048))
    AND ((fbp IS NULL) OR (char_length(fbp) <= 256))
    AND ((fbc IS NULL) OR (char_length(fbc) <= 512))
  );

CREATE POLICY "Authenticated users can view page visits"
  ON public.page_visits
  FOR SELECT TO authenticated
  USING (true);

-- Agregar time_to_click_ms a button_clicks
ALTER TABLE public.button_clicks
  ADD COLUMN IF NOT EXISTS time_to_click_ms integer;

-- Re-crear policy de insert para validar el nuevo campo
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
  AND ((time_to_click_ms IS NULL) OR ((time_to_click_ms >= 0) AND (time_to_click_ms <= 86400000)))
);