-- Tabla para capturar leads antes del checkout
CREATE TABLE public.leads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  source TEXT,
  fbp TEXT,
  fbc TEXT,
  user_agent TEXT,
  event_source_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Índice para búsquedas por email
CREATE INDEX idx_leads_email ON public.leads(email);
CREATE INDEX idx_leads_created_at ON public.leads(created_at DESC);

-- RLS habilitado
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Insert público (cualquiera puede registrarse desde el sitio)
CREATE POLICY "Anyone can insert leads"
  ON public.leads
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Sin política de SELECT/UPDATE/DELETE: nadie puede leer ni modificar
-- desde el cliente. El acceso a los datos se hace desde el panel de backend
-- usando la service role key.