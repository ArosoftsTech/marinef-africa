-- ============================================================
-- MIGRATION 016 : Normalisation et sécurisation des dons
-- ============================================================
BEGIN;

-- 1. Création table donors
CREATE TABLE IF NOT EXISTS public.donors (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  organization TEXT,
  phone TEXT,
  country TEXT,
  kyc_status TEXT DEFAULT 'pending',
  kyc_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Mise à jour table donations
-- Ajout des colonnes pour le modèle normalisé
ALTER TABLE public.donations 
  ADD COLUMN IF NOT EXISTS donor_id UUID REFERENCES public.donors(id),
  ADD COLUMN IF NOT EXISTS gateway_payment_id TEXT,
  ADD COLUMN IF NOT EXISTS amount_fiat NUMERIC,
  ADD COLUMN IF NOT EXISTS fiat_currency TEXT,
  ADD COLUMN IF NOT EXISTS amount_crypto NUMERIC,
  ADD COLUMN IF NOT EXISTS crypto_currency TEXT,
  ADD COLUMN IF NOT EXISTS crypto_network TEXT,
  ADD COLUMN IF NOT EXISTS crypto_address TEXT,
  ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS confirmed_at TIMESTAMPTZ;

-- 3. Création table donation_events
CREATE TABLE IF NOT EXISTS public.donation_events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  donation_id UUID REFERENCES public.donations(id),
  event_type TEXT NOT NULL,
  provider TEXT,
  event_id TEXT,
  payload JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3bis. Index d'intégrité et de performance
-- Un identifiant de paiement passerelle ne peut correspondre qu'à un seul don.
CREATE UNIQUE INDEX IF NOT EXISTS donations_gateway_payment_id_key
  ON public.donations (gateway_payment_id)
  WHERE gateway_payment_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS donations_status_created_at_idx
  ON public.donations (status, created_at);

-- 4. Sécurisation : Retrait accès public INSERT sur donations
DROP POLICY IF EXISTS "Public insert donations" ON public.donations;

-- 5. RLS pour nouvelles tables
ALTER TABLE public.donors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donation_events ENABLE ROW LEVEL SECURITY;

-- Seul un administrateur peut lire/gérer ces tables.
-- L'API utilise la clé service_role (hors RLS) pour écrire.
DROP POLICY IF EXISTS "Admin manage donors" ON public.donors;
DROP POLICY IF EXISTS "Admin manage donation_events" ON public.donation_events;
CREATE POLICY "Admin manage donors" ON public.donors
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin manage donation_events" ON public.donation_events
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

COMMIT;
