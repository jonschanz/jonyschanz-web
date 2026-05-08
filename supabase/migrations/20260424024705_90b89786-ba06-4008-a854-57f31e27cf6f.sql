-- Reemplazar política permisiva por una con validaciones de formato
DROP POLICY IF EXISTS "Anyone can insert leads" ON public.leads;

CREATE POLICY "Public can insert valid leads"
  ON public.leads
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(trim(name)) BETWEEN 2 AND 100
    AND char_length(trim(email)) BETWEEN 5 AND 254
    AND email ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$'
    AND (source IS NULL OR char_length(source) <= 64)
    AND (fbp IS NULL OR char_length(fbp) <= 256)
    AND (fbc IS NULL OR char_length(fbc) <= 512)
    AND (user_agent IS NULL OR char_length(user_agent) <= 512)
    AND (event_source_url IS NULL OR char_length(event_source_url) <= 2048)
  );