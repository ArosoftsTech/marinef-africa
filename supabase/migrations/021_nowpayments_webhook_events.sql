-- ============================================================
-- MIGRATION 021 : Événements de webhook NOWPayments normalisés
-- ============================================================
-- Cette migration ajoute les types d'événements normalisés pour le webhook NOWPayments
-- et s'assure que la contrainte d'unicité sur (provider, event_id) existe.
-- ============================================================
BEGIN;

-- Les types d'événements normalisés pour NOWPayments :
-- payment_created (waiting)
-- payment_confirming (confirming)
-- payment_confirmed (confirmed)
-- payment_sending (sending)
-- payment_partially_paid (partially_paid)
-- payment_finished (finished) -> succeeded
-- payment_failed (failed)
-- payment_expired (expired)
-- payment_refunded (refunded)
-- payment_status_update (confirming, confirmed, sending)
-- payment_status_received (waiting, unknown)
-- payment_created (waiting - à la création)
-- payment.amount_mismatch (écart de montant)
-- payment.partially_paid (paiement partiel)
-- payment.status_regression_ignored (tentative de régression)
-- payment.unknown_status (statut inconnu)
-- payment.payment_id_mismatch (mismatch payment_id)
-- payment.amount_mismatch (écart montant)
-- reconciliation.run (réconciliation quotidienne)
-- reconciliation.completed / reconciliation.failed / etc.

-- L'index unique sur (provider, event_id) existe déjà depuis la migration 019
-- CREATE UNIQUE INDEX IF NOT EXISTS donation_events_provider_event_key
--   ON public.donation_events (provider, event_id)
--   WHERE provider IS NOT NULL AND event_id IS NOT NULL;

-- Commentaire mis à jour pour refléter les nouveaux types d'événements
COMMENT ON TABLE public.donation_events IS
  'Journal des événements de paiement. Types d''événements NOWPayments normalisés :
   payment_created, payment_confirming, payment_confirmed, payment_sending,
   payment_partially_paid, payment_finished, payment_failed, payment_expired,
   payment_refunded, payment_status_update, payment_status_received,
   payment.amount_mismatch, payment.partially_paid, payment.status_regression_ignored,
   payment.unknown_status, payment.payment_id_mismatch, payment.amount_mismatch,
   reconciliation.run, reconciliation.completed, reconciliation.failed, etc.';

COMMIT;