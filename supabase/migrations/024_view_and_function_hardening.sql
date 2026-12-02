-- ============================================================
-- MIGRATION 024 : DURCISSEMENT DES VUES ET FONCTIONS
-- Marine Foundation Africa — Supabase PostgreSQL
-- ============================================================
-- Audit du 27/11/2026, complément de la migration 023.
--
-- Les vues du schéma public appartiennent à `postgres` et
-- contournent donc le RLS des tables sous-jacentes. Elles
-- avaient hérité des GRANT ALL par défaut de Supabase :
--
--   * public_directory  : vue auto-modifiable sur members.
--     anon pouvait INSERT/UPDATE/DELETE des membres via la vue.
--   * settings_view     : vue auto-modifiable sur settings.
--     anon pouvait modifier la configuration du site.
--   * public_directory exposait qr_token, un jeton porteur
--     permettant d'accéder au profil public d'un membre.
--   * admin_donation_totals était lisible par anon (totaux
--     de dons, y compris les dons de test).
--
-- Les fonctions SECURITY DEFINER étaient exécutables par
-- PUBLIC par défaut :
--   * activate_member_card : n'importe qui pouvait activer une
--     carte et générer un QR token pour un membre arbitraire.
--
-- Principe :
--   * vues publiques en lecture seule ;
--   * admin_donation_totals réservée à service_role ;
--   * activate_member_card / generate_qr_token / verify_public_card
--     réservées à service_role ;
--   * verify_member_by_qr_token reste publique (page de vérification).
-- ============================================================

BEGIN;

-- ============================================================
-- 1. VUES — lecture seule, droits minimaux.
-- ============================================================
REVOKE ALL ON public.admin_donation_totals FROM anon, authenticated;
REVOKE ALL ON public.public_donation_stats FROM anon, authenticated;
REVOKE ALL ON public.public_directory FROM anon, authenticated;
REVOKE ALL ON public.settings_view FROM anon, authenticated;

GRANT SELECT ON public.public_donation_stats TO anon, authenticated;
GRANT SELECT ON public.settings_view TO anon, authenticated;

-- public_directory : reconstruction sans qr_token.
DROP VIEW public.public_directory;

CREATE VIEW public.public_directory AS
SELECT
  id,
  first_name,
  last_name,
  photo_url,
  role,
  country,
  city,
  status,
  member_card_number,
  card_issued_at,
  card_expires_at,
  role_metadata - 'email' - 'phone' - 'adresse' AS public_role_metadata
FROM public.members
WHERE status = 'actif'::public.member_status;

GRANT SELECT ON public.public_directory TO anon, authenticated;

-- ============================================================
-- 2. FONCTIONS SECURITY DEFINER — retrait de l'accès public.
-- ============================================================
REVOKE EXECUTE ON FUNCTION public.activate_member_card(uuid, text, timestamp with time zone) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.activate_member_card(uuid, text, timestamp with time zone) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.activate_member_card(uuid, text, timestamp with time zone) TO service_role;

REVOKE EXECUTE ON FUNCTION public.generate_qr_token() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.generate_qr_token() FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.generate_qr_token() TO service_role;

REVOKE EXECUTE ON FUNCTION public.verify_public_card(text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.verify_public_card(text) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.verify_public_card(text) TO service_role;

REVOKE EXECUTE ON FUNCTION public.prevent_member_privilege_escalation() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.prevent_member_privilege_escalation() FROM anon, authenticated;

REVOKE EXECUTE ON FUNCTION public.prevent_deprecated_payment_method() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.prevent_deprecated_payment_method() FROM anon, authenticated;

COMMIT;
