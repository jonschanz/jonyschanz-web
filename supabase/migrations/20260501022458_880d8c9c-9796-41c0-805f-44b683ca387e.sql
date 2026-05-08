CREATE TABLE public.meta_ads_insights (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  date_start date NOT NULL,
  ad_id text NOT NULL,
  ad_name text,
  adset_id text,
  adset_name text,
  campaign_id text,
  campaign_name text,
  spend numeric DEFAULT 0,
  impressions bigint DEFAULT 0,
  clicks bigint DEFAULT 0,
  ctr numeric DEFAULT 0,
  cpc numeric DEFAULT 0,
  cpm numeric DEFAULT 0,
  reach bigint DEFAULT 0,
  conversions numeric DEFAULT 0,
  conversion_value numeric DEFAULT 0,
  roas numeric DEFAULT 0,
  cost_per_conversion numeric DEFAULT 0,
  raw jsonb,
  synced_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, date_start, ad_id)
);

CREATE INDEX idx_meta_ads_insights_user_date ON public.meta_ads_insights (user_id, date_start);
CREATE INDEX idx_meta_ads_insights_user_ad ON public.meta_ads_insights (user_id, ad_id);

ALTER TABLE public.meta_ads_insights ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners can view own insights"
ON public.meta_ads_insights FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Owners can insert own insights"
ON public.meta_ads_insights FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Owners can update own insights"
ON public.meta_ads_insights FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Owners can delete own insights"
ON public.meta_ads_insights FOR DELETE
TO authenticated
USING (auth.uid() = user_id);