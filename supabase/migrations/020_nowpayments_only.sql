-- ============================================================
-- MIGRATION 020 : NOWPayments comme unique moyen de paiement
-- ============================================================
-- Cette migration :
--   * Remplace le trigger de blocage pour n'autoriser QUE 'nowpayments'
--   * Ajoute une contrainte CHECK sur payment_method
--   * Met à jour le commentaire de la colonne
--   * Les anciennes méthodes (paypal, bank_transfer, stripe, cinetpay, mobile_money, etc.)
--     restent lisibles en lecture (historique) mais sont interdites en écriture
--   * Aucune ligne de donations / donation_events n'est supprimée
-- ============================================================
BEGIN;

-- 1. Mise à jour du trigger de blocage : seul 'nowpayments' est autorisé
CREATE OR REPLACE FUNCTION public.prevent_deprecated_payment_method()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  -- Seule NOWPayments est maintenant autorisée
  allowed_methods CONSTANT text[] := ARRAY['nowpayments'];
  -- Toutes les autres méthodes sont historiques et interdites en écriture
  deprecated_methods CONSTANT text[] := ARRAY[
    'stripe', 'paypal', 'bank_transfer', 'crypto',
    'cinetpay', 'mobile_money', 'mobile-money', 'orange', 'mtn', 'wave', 'telecom'
  ];
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.payment_method IS NOT NULL AND NEW.payment_method != ANY (allowed_methods) THEN
      RAISE EXCEPTION 'Méthode de paiement non supportée : %. Seul "nowpayments" est autorisé.', NEW.payment_method
        USING ERRCODE = '23514';
    END IF;
  ELSIF NEW.payment_method IS DISTINCT FROM OLD.payment_method THEN
    -- Tout changement de méthode vers une valeur non autorisée est refusé
    IF NEW.payment_method IS NOT NULL AND NEW.payment_method != ANY (allowed_methods) THEN
      RAISE EXCEPTION 'Méthode de paiement non supportée : %. Seul "nowpayments" est autorisé.', NEW.payment_method
        USING ERRCODE = '23514';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS donations_block_deprecated_methods ON public.donations;
CREATE TRIGGER donations_block_deprecated_methods
  BEFORE INSERT OR UPDATE OF payment_method ON public.donations
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_deprecated_payment_method();

-- 2. Contrainte CHECK pour garantir l'intégrité au niveau base de données
--    Les valeurs historiques restent autorisées ici pour ne pas bloquer les
--    mises à jour de lignes anciennes (statut, réconciliation, etc.).
--    L'interdiction d'écrire une nouvelle méthode autre que NOWPayments est
--    portée par le trigger ci-dessus, qui ne s'exécute que si payment_method
--    change.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'donations_payment_method_check'
      AND conrelid = 'public.donations'::regclass
  ) THEN
    ALTER TABLE public.donations
      ADD CONSTRAINT donations_payment_method_check
      CHECK (
        payment_method IS NULL
        OR payment_method IN (
          'nowpayments',
          'stripe', 'paypal', 'bank_transfer', 'crypto',
          'cinetpay', 'mobile_money', 'mobile-money',
          'orange', 'mtn', 'wave', 'telecom'
        )
      );
  END IF;
END
$$;

-- 3. Mise à jour du commentaire de la colonne
COMMENT ON COLUMN public.donations.payment_method IS
  'Moyen de paiement. Seule la valeur "nowpayments" est autorisée pour les nouveaux dons. Les valeurs paypal/bank_transfer/stripe/crypto/cinetpay/mobile_money/orange/mtn/wave/telecom sont historiques (lecture seule).';

-- 3. Mise à jour du commentaire is_test
COMMENT ON COLUMN public.donations.is_test IS
  'true = don de test/sandbox (NOWPayments sandbox). Exclu des statistiques publiques et signalé dans l''administration.';

COMMIT;