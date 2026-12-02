# PayPal Edge Function

Supabase Edge Function pour gérer les paiements PayPal (Orders v2) : création d'ordre, capture, webhook.

## Endpoints

| Action | Méthode | Paramètres | Description |
|--------|---------|------------|-------------|
| `init` | POST | `amount`, `currency`, `donation_id`, `reference`, `email`, `project_label` | Créer un ordre PayPal et retourner `approve_url` |
| `capture` | POST | `order_id`, `donation_id` | Capturer un ordre PayPal après approbation |
| `webhook` | POST | (automatique via PayPal) | Gérer les notifications PayPal (signature vérifiée) |
| `get-order` | POST | `order_id` | Récupérer les détails d'un ordre |

## Déploiement

```bash
# 1. Configurer les secrets
supabase secrets set \
  PAYPAL_CLIENT_ID="..." \
  PAYPAL_SECRET="..." \
  PAYPAL_MODE="sandbox" \
  PAYPAL_WEBHOOK_ID="wh_..." \
  SUPABASE_URL="https://xxx.supabase.co" \
  SUPABASE_SERVICE_ROLE_KEY="..." \
  FRONTEND_URL="https://marinef-africa.org"

# 2. Déployer
supabase functions deploy paypal --project-ref <ref>

# 3. Configurer le webhook dans PayPal Dashboard
# URL: https://<ref>.supabase.co/functions/v1/paypal?action=webhook
# Événements : CHECKOUT.ORDER.APPROVED, PAYMENT.CAPTURE.COMPLETED, etc.
```

## Variables d'environnement (secrets)

| Variable | Requis | Description |
|----------|--------|-------------|
| `PAYPAL_CLIENT_ID` | ✅ | Client ID PayPal (sandbox ou live) |
| `PAYPAL_SECRET` | ✅ | Secret PayPal |
| `PAYPAL_MODE` | ✅ | `sandbox` ou `production` |
| `PAYPAL_WEBHOOK_ID` | ⚠️ | Webhook ID PayPal (pour vérification signature) |
| `SUPABASE_URL` | ✅ | URL du projet Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | Clé service_role Supabase |
| `FRONTEND_URL` | ✅ | URL du frontend (ex: https://marinef-africa.org) |

## Utilisation depuis le frontend

```typescript
// 1. Initialiser le paiement
const response = await fetch(
  `https://<ref>.supabase.co/functions/v1/paypal?action=init`,
  {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${anonKey}` },
    body: JSON.stringify({
      amount: 50,
      currency: "USD",
      donation_id: "uuid-du-don",
      reference: "MF-PAYPAL-123456",
      email: "donor@example.com",
      project_label: "Fonds général",
    }),
  });

const { approve_url, order } = await response.json();
window.location.href = approve_url; // Rediriger l'utilisateur

// 2. Après retour utilisateur, capturer
await fetch(
  `https://<ref>.supabase.co/functions/v1/paypal?action=capture`,
  {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${anonKey}` },
    body: JSON.stringify({ order_id: order.id, donation_id: "uuid-du-don" }),
  });
```

## Sécurité

- Signature webhook vérifiée via `verify-webhook-signature` PayPal
- Idempotence via `donation_events` (event_id unique)
- Tokens PayPal mis en cache (expiration auto)
- Aucune clé exposée côté client
- Service role uniquement pour écriture DB