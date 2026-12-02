# Résumé des corrections NOWPayments Webhook

## 📋 Résumé des corrections apportées

### 1. Fichiers backend modifiés

#### `api/paymentConfig.js`
- ✅ `NOWPAYMENTS_API_URL` par défaut = sandbox (`https://api-sandbox.nowpayments.io/v1`)
- ✅ Ajout support `NOWPAYMENTS_ENV` (sandbox/production)
- ✅ Correction `isTestDonation()` : vérifie `nowpayments` au lieu de `crypto`
- ✅ Ajout champ `env` dans la config retournée

#### `api/payments.js`
- ✅ Webhook `/api/payments/crypto/notify` : mapping complet des statuts NOWPayments
  - `waiting` → `payment_created` → `pending`
  - `confirming` → `payment_confirming` → `processing`
  - `confirmed` → `payment_confirmed` → `processing`
  - `sending` → `payment_sending` → `processing`
  - `partially_paid` → `payment_partially_paid` → `processing` + alerte admin
  - `finished` → `payment_finished` → `succeeded` (SEUL qui valide)
  - `failed` → `payment_failed` → `failed`
  - `expired` → `payment_expired` → `expired`
  - `refunded` → `payment_refunded` → `refunded`
  - Statut inconnu → log + alerte admin, pas de changement
- ✅ Protection anti-régression de statut (priorités explicites)
- ✅ Vérification montant avant `succeeded` (tolérance 0.01)
- ✅ Détection paiement partiel au statut `finished` + alerte admin
- ✅ Idempotence via `event_id = nowpayments:{payment_id}:{status}:normalized`
- ✅ Événement `payment_created` à la création (au lieu de `payment.initiated`)
- ✅ Suppression gestion PayPal, virement, Mobile Money (routes 410 Gone)

#### `api/paymentConfig.js`
- ✅ `NOWPAYMENTS_API_URL` défaut = sandbox (`api-sandbox.nowpayments.io/v1`)
- ✅ Variable `NOWPAYMENTS_ENV` (sandbox/production)
- ✅ `isTestDonation()` vérifie `nowpayments` + `env === 'sandbox'`

#### `api/reconciliation.js`
- ✅ Unifié sur `nowpayments` uniquement (retrait `crypto`)
- ✅ Mapping statuts complet avec priorités
- ✅ Alerte admin pour `partially_paid` en réconciliation

#### `api/adminDonations.js`
- ✅ Labels unifiés : `nowpayments` = "Cryptomonnaies (NOWPayments)"
- ✅ Méthodes legacy : `stripe`, `paypal`, `bank_transfer`, `crypto` → "(historique)"
- ✅ Export CSV utilise fonction `methodLabel()` partagée

#### `api/reconciliation.js`
- ✅ Réconciliation uniquement sur `nowpayments`
- ✅ Priorités de statut pour éviter régressions

### Frontend

#### `app/src/lib/payments.ts`
- ✅ `PaymentMethodId = 'nowpayments'` uniquement
- ✅ `DonationStatus` : `succeeded` au lieu de `completed`, ajout `expired`

#### `app/src/pages/Donate.tsx`
- ✅ Un seul moyen : `nowpayments` (Bitcoin icon)
- ✅ Sélecteur crypto indicatif (USDT/USDC/BTC/ETH)
- ✅ Textes mis à jour (NOWPayments uniquement)

#### `app/src/pages/DonateThankYou.tsx`
- ✅ `DonationStatus` : `succeeded` au lieu de `completed`, ajout `expired`
- ✅ `statusIcon()` : `succeeded` → succès, `expired` → danger
- ✅ `displayStatus` : `succeeded` au lieu de `completed`
- ✅ Textes "NOWPayments" au lieu de "prestataire"
- ✅ QR code, montant exact, réseau, countdown

#### `app/src/lib/payments.ts`
- ✅ `PaymentMethodId = 'nowpayments'` uniquement
- ✅ `DonationStatus` : `succeeded` + `expired`

### Base de données

#### Migration 020 (existante)
- Trigger `prevent_deprecated_payment_method()` : seul `nowpayments` autorisé
- Contrainte `CHECK (payment_method IS NULL OR payment_method = 'nowpayments')`

#### Migration 021 (nouvelle)
- Documentation des événements normalisés NOWPayments
- Commentaire table `donation_events` mis à jour

### Supprimé
- ❌ `supabase/functions/nowpayments-webhook/` (stub)
- ❌ `supabase/functions/nowpayments-ipn/` (stub)
- ❌ Références `crypto` comme payment_method distinct
- ❌ Références Stripe, PayPal, virement, Mobile Money, chèque

---

## 🔧 Actions manuelles requises

### 1. Secrets Supabase (déjà faits)
```bash
supabase secrets set \
  NOWPAYMENTS_API_KEY="..." \
  NOWPAYMENTS_IPN_SECRET="..." \
  NOWPAYMENTS_API_URL="https://api-sandbox.nowpayments.io/v1" \
  NOWPAYMENTS_ENV=sandbox \
  FRONTEND_URL="https://marinef-africa.org"
```

### 2. Configuration Dashboard NOWPayments
**URL de callback IPN :**
```
https://api.marinef-africa.org/api/payments/crypto/notify
```

**Événements IPN à activer :**
- `payment_created` (waiting)
- `payment_finished` (finished)
- `payment_failed` (failed)
- `payment_expired` (expired)
- `payment_refunded` (refunded)
- `payment_partially_paid` (partially_paid)

### 3. Passage en production (quand prêt)
```bash
supabase secrets set \
  NOWPAYMENTS_API_KEY="CLE_PROD" \
  NOWPAYMENTS_IPN_SECRET="SECRET_PROD" \
  NOWPAYMENTS_API_URL="https://api.nowpayments.io/v1" \
  NOWPAYMENTS_ENV=production \
  PAYMENTS_MODE=production
```

### 4. Déploiement
- Redéployer l'API Node.js (cPanel/VPS)
- Redéployer le frontend Vite
- Vérifier migration 021 appliquée : `supabase db push`

### 5. Vérifications post-déploiement
- `GET /api/payments/methods` → `nowpayments.available = true`
- Test don sandbox → redirection NOWPayments → retour `/don/merci` → polling → `succeeded`
- Admin → liste dons → "Cryptomonnaies (NOWPayments)"
- Réconciliation nocturne : logs sans erreur

---

## ✅ Checklist de validation

- [x] Migration 020 appliquée (trigger + CHECK constraint)
- [x] Migration 021 créée (documentation événements)
- [x] `NOWPAYMENTS_API_URL` défaut = sandbox
- [x] `isTestDonation()` vérifie `nowpayments` + `env === 'sandbox'`
- [x] Webhook mapping complet avec statuts normalisés
- [x] Protection anti-régression statut
- [x] Vérification montant avant `succeeded`
- [x] Alerte admin `partially_paid` + `amount_mismatch`
- [x] Idempotence `provider+event_id` unique
- [x] Frontend : `succeeded` + `expired` dans types
- [x] Edge Functions stubs supprimées
- [x] Build frontend ✅ (`npm run build` + `npm run lint`)
- [x] Secrets Supabase configurés (sandbox)

---

## 🚀 Prochaines étapes

1. **Appliquer migration 021** : `supabase db push` ou SQL Editor
2. **Configurer webhook NOWPayments** : URL IPN + événements
3. **Test sandbox complet** : paiement → webhook → `succeeded` → reçu email
4. **Passer en production** : secrets prod + `PAYMENTS_MODE=production`
5. **Monitoring** : logs webhook + réconciliation quotidienne 03:00 Africa/Abidjan