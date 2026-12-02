-- ============================================================
-- MIGRATION 018 : Durcissement RLS des tables de dons
-- ============================================================
-- La migration 016 avait accordé la gestion de `donors` et
-- `donation_events` à tout utilisateur authentifié. Ces tables
-- contiennent des données personnelles (nom, e-mail, téléphone)
-- et financières : l'accès est désormais réservé aux administrateurs.
--
-- L'API backend écrit avec la clé service_role et n'est pas
-- concernée par ces politiques.
-- ============================================================
BEGIN;

DROP POLICY IF EXISTS "Auth manage donors" ON public.donors;
DROP POLICY IF EXISTS "Auth manage donation_events" ON public.donation_events;
DROP POLICY IF EXISTS "Admin manage donors" ON public.donors;
DROP POLICY IF EXISTS "Admin manage donation_events" ON public.donation_events;

CREATE POLICY "Admin manage donors" ON public.donors
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Admin manage donation_events" ON public.donation_events
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Intégrité : un identifiant de paiement passerelle = un seul don.
CREATE UNIQUE INDEX IF NOT EXISTS donations_gateway_payment_id_key
  ON public.donations (gateway_payment_id)
  WHERE gateway_payment_id IS NOT NULL;

-- Performance : requête quotidienne de réconciliation.
CREATE INDEX IF NOT EXISTS donations_status_created_at_idx
  ON public.donations (status, created_at);

COMMIT;
