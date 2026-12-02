-- ============================================================
-- MIGRATION 020 : totaux admin ventilés test / production
-- ============================================================
-- La vue `admin_donation_totals` ne distinguait pas les dons de test.
-- L'administration doit pouvoir afficher séparément les montants réels
-- et les montants sandbox sans jamais les additionner.
-- ============================================================
BEGIN;

DROP VIEW IF EXISTS public.admin_donation_totals;

CREATE VIEW public.admin_donation_totals AS
SELECT
  COALESCE(NULLIF(fiat_currency, ''), NULLIF(currency, ''), 'USD') AS currency,
  status,
  is_test,
  COUNT(*)::bigint AS donation_count,
  SUM(COALESCE(amount_fiat, amount))::numeric AS total_amount
FROM public.donations
GROUP BY 1, 2, 3;

COMMENT ON VIEW public.admin_donation_totals IS
  'Totaux des dons par devise, statut et mode test/production. Aucune addition entre devises.';

REVOKE ALL ON public.admin_donation_totals FROM PUBLIC;
GRANT SELECT ON public.admin_donation_totals TO service_role;

COMMIT;
