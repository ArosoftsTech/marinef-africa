-- ============================================================
-- MIGRATION 019 : Intégrité des dons, séparation test/production,
-- retrait définitif de Mobile Money et statistiques publiques.
-- ============================================================
-- Cette migration est strictement additive :
--   * aucune ligne de donations / donation_events n'est supprimée ;
--   * les anciennes méthodes Mobile Money restent lisibles (historique) ;
--   * toute nouvelle écriture Mobile Money est bloquée.
--
-- Les dons déjà présents avant cette migration sont marqués `is_test = true`
-- tant qu'un administrateur ne les a pas vérifiés. Ils ne peuvent donc pas
-- alimenter les statistiques publiques par erreur.
-- ============================================================
BEGIN;

-- 1. Colonnes d'intégrité et de qualification du don
ALTER TABLE public.donations
  ADD COLUMN IF NOT EXISTS provider_ref TEXT,
  ADD COLUMN IF NOT EXISTS is_test BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS contribution_type TEXT NOT NULL DEFAULT 'don',
  ADD COLUMN IF NOT EXISTS is_anonymous BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS message TEXT;

-- 2. Les dons existants n'ont pas de preuve de mode production :
--    on les exclut des statistiques publiques jusqu'à validation manuelle.
UPDATE public.donations
SET is_test = true
WHERE is_test = false;

-- 3. Type de contribution : don, participation, investissement.
--    (L'investissement en ligne n'est pas proposé ; ce type sert à qualifier
--    une intention traitée hors paiement, jamais à masquer un paiement.)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'donations_contribution_type_check'
      AND conrelid = 'public.donations'::regclass
  ) THEN
    ALTER TABLE public.donations
      ADD CONSTRAINT donations_contribution_type_check
      CHECK (contribution_type IN ('don', 'participation', 'investissement'));
  END IF;
END
$$;

-- 4. Unicité des références fournisseur (PayPal order ID, Stripe session ID,
--    NOWPayments payment ID). Les anciennes valeurs sont reprises de
--    gateway_payment_id pour ne pas casser l'historique.
UPDATE public.donations
SET provider_ref = gateway_payment_id
WHERE provider_ref IS NULL
  AND gateway_payment_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS donations_provider_ref_key
  ON public.donations (provider_ref)
  WHERE provider_ref IS NOT NULL;

-- 5. Idempotence des webhooks : un événement fournisseur ne peut être
--    enregistré qu'une seule fois.
CREATE UNIQUE INDEX IF NOT EXISTS donation_events_provider_event_key
  ON public.donation_events (provider, event_id)
  WHERE provider IS NOT NULL
    AND event_id IS NOT NULL;

-- 6. Performance des statistiques publiques et de la réconciliation.
CREATE INDEX IF NOT EXISTS donations_public_stats_idx
  ON public.donations (status, is_test, confirmed_at);

CREATE INDEX IF NOT EXISTS donations_payment_method_status_idx
  ON public.donations (payment_method, status);

-- 7. Blocage des nouvelles écritures Mobile Money.
--    Les lignes historiques restent modifiables (statut, note) tant que
--    leur payment_method n'est pas changé.
CREATE OR REPLACE FUNCTION public.prevent_deprecated_payment_method()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  deprecated_methods CONSTANT text[] := ARRAY[
    'cinetpay', 'mobile_money', 'mobile-money', 'orange', 'mtn', 'wave', 'telecom'
  ];
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.payment_method = ANY (deprecated_methods) THEN
      RAISE EXCEPTION 'Méthode de paiement retirée : %. Utilisez carte, PayPal, virement ou cryptomonnaie.', NEW.payment_method
        USING ERRCODE = '23514';
    END IF;
  ELSIF NEW.payment_method IS DISTINCT FROM OLD.payment_method
        AND NEW.payment_method = ANY (deprecated_methods) THEN
    RAISE EXCEPTION 'Méthode de paiement retirée : %. Utilisez carte, PayPal, virement ou cryptomonnaie.', NEW.payment_method
      USING ERRCODE = '23514';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS donations_block_deprecated_methods ON public.donations;
CREATE TRIGGER donations_block_deprecated_methods
  BEFORE INSERT OR UPDATE OF payment_method ON public.donations
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_deprecated_payment_method();

COMMENT ON COLUMN public.donations.payment_method IS
  'Moyen de paiement. Les valeurs cinetpay/mobile_money/orange/mtn/wave/telecom sont historiques et interdites en écriture depuis la migration 019.';

COMMENT ON COLUMN public.donations.is_test IS
  'true = don de test/sandbox. Exclu des statistiques publiques et signalé dans l''administration.';

-- 8. Statistiques publiques : uniquement les dons confirmés et non-test.
--    Aucune donnée personnelle n'est exposée, seulement des agrégats.
CREATE OR REPLACE VIEW public.public_donation_stats AS
SELECT
  COALESCE(NULLIF(fiat_currency, ''), NULLIF(currency, ''), 'USD') AS currency,
  COUNT(*)::bigint AS donation_count,
  SUM(COALESCE(amount_fiat, amount))::numeric AS total_amount,
  MAX(confirmed_at) AS last_confirmed_at
FROM public.donations
WHERE status = 'completed'
  AND is_test = false
GROUP BY 1;

COMMENT ON VIEW public.public_donation_stats IS
  'Agrégats publics des dons confirmés hors test. Aucune donnée personnelle.';

REVOKE ALL ON public.public_donation_stats FROM PUBLIC;
GRANT SELECT ON public.public_donation_stats TO anon, authenticated, service_role;

-- 9. Agrégats réservés à l'administration (via l'API service_role).
CREATE OR REPLACE VIEW public.admin_donation_totals AS
SELECT
  COALESCE(NULLIF(fiat_currency, ''), NULLIF(currency, ''), 'USD') AS currency,
  status,
  COUNT(*)::bigint AS donation_count,
  SUM(COALESCE(amount_fiat, amount))::numeric AS total_amount
FROM public.donations
GROUP BY 1, 2;

COMMENT ON VIEW public.admin_donation_totals IS
  'Totaux des dons par devise et statut, toutes origines confondues (test inclus).';

REVOKE ALL ON public.admin_donation_totals FROM PUBLIC;
GRANT SELECT ON public.admin_donation_totals TO service_role;

COMMIT;
