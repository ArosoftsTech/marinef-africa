# Fonctions obsolètes — ne pas déployer

Ce dossier contient d'anciennes fonctions Deno/Vercel abandonnées. Elles sont
incomplètes (vérification de signature PayPal absente, imports manquants) et ne
sont utilisées ni par l'application React ni par l'API Express.

Le backend de paiement actif se trouve dans `api/` :

- `api/payments.js` — routes carte, PayPal, virement, cryptomonnaies ;
- `api/paymentProviders.js` — appels signés aux prestataires ;
- `api/reconciliation.js` — réconciliation quotidienne.

Ces fichiers sont exclus de la compilation TypeScript (`app/tsconfig.json`).
Ils ne doivent pas être déployés en production.
