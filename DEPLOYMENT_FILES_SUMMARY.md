# 📦 Fichiers de déploiement créés - Marine Foundation Africa

## 📁 Structure des fichiers créés

```
Marine Afrique/
├── deploy-api.sh              # Script déploiement API (bash)
├── deploy-frontend.sh         # Script déploiement Frontend (bash)
├── ecosystem.config.js        # Configuration PM2 (API + Frontend + Reconciliation)
├── docker-compose.yml         # Docker Compose production
├── docker-compose.staging.yml # Docker Compose staging (à créer)
├── .env.production            # Variables d'env API production
├── .env.staging               # Variables d'env API staging
├── app/.env.production        # Variables d'env Frontend production
├── app/.env.staging           # Variables d'env Frontend staging
├── api/Dockerfile             # Dockerfile API (multi-stage)
├── app/Dockerfile.frontend    # Dockerfile Frontend (multi-stage)
├── nginx/nginx.conf           # Config Nginx principale
├── nginx/conf.d/default.conf  # Config site Nginx (SSL + proxy API)
├── .github/workflows/deploy.yml # CI/CD GitHub Actions
├── ecosystem.config.js        # PM2 config (API + Frontend + Cron)
├── supabase/migrations/021_nowpayments_webhook_events.sql
├── CHANGES_NOWPAYMENTS_WEBHOOK.md
└── DEPLOYMENT_FILES_SUMMARY.md (ce fichier)
```

---

## 🚀 Scripts de déploiement

### `deploy-api.sh`
```bash
# Usage
./deploy-api.sh production    # Déploiement production
./deploy-api.sh staging       # Déploiement staging
```
**Fonctionnalités :**
- Backup automatique avec timestamp
- Installation dépendances + build
- Arrêt/redémarrage PM2 zero-downtime
- Health check automatique
- Rollback possible via backup tar.gz

### `deploy-frontend.sh`
```bash
# Usage
./deploy-frontend.sh production
./deploy-frontend.sh staging
```
**Fonctionnalités :**
- Build Vite production
- Config Nginx auto (SSL Let's Encrypt + proxy API)
- Certbot auto pour SSL
- PM2 pour serveur statique `serve`
- Health check

---

## ⚙️ Configuration PM2 (`ecosystem.config.js`)

### Applications gérées :
| App | Script | Instances | Port | Description |
|-----|--------|-----------|------|-------------|
| `marine-afrique-api` | `server.js` | max (cluster) | 3001 | API Node.js |
| `marine-afrique-frontend` | `npx serve -s . -l 3000` | 1 | 3000 | Frontend statique |
| `marine-afrique-reconciliation` | `reconciliation.js` | 1 (cron) | - | Réconciliation 03:00 |

**Fonctionnalités PM2 :**
- Cluster mode pour API (tous les cœurs CPU)
- Redémarrage auto si mémoire > 500MB (API) / 200MB (Frontend)
- Logs rotatifs dans `/var/log/pm2/`
- Redémarrage auto au reboot (`pm2 startup` + `pm2 save`)

---

## 🐳 Docker

### `docker-compose.yml` (Production)
```bash
# Démarrer
docker-compose up -d

# Logs
docker-compose logs -f api
docker-compose logs -f frontend

# Arrêt
docker-compose down
```

**Services :**
- `api` : Node.js 20 Alpine, port 3001, healthcheck `/api/health`
- `frontend` : Nginx + Vite build, ports 80/443, proxy `/api/` vers API
- `certbot` : Profil pour renouvellement SSL (`docker-compose --profile certbot up certbot`)

### `docker-compose.staging.yml` (à créer)
```yaml
version: '3.8'
services:
  api:
    image: ghcr.io/.../api:staging
    environment:
      - PAYMENTS_MODE=sandbox
      - NOWPAYMENTS_API_URL=https://api-sandbox.nowpayments.io/v1
  frontend:
    image: ghcr.io/.../frontend:staging
```

---

## ☁️ CI/CD GitHub Actions (`.github/workflows/deploy.yml`)

### Pipeline complet :
1. **Test & Lint** → `npm run lint` + `tsc --noEmit` + tests
2. **Build Images** → Build + push vers `ghcr.io` (cache GHA)
3. **Deploy Staging** → Auto sur push `develop`
3. **Deploy Production** → Auto sur push `main` + approval manuel

### Secrets GitHub requis :
| Secret | Description |
|--------|-------------|
| `STAGING_HOST` | IP/hostname serveur staging |
| `STAGING_USER` | User SSH staging |
| `STAGING_SSH_KEY` | Clé privée SSH staging |
| `PRODUCTION_HOST` | IP/hostname serveur prod |
| `PRODUCTION_USER` | User SSH prod |
| `PRODUCTION_SSH_KEY` | Clé privée SSH prod |
| `SLACK_WEBHOOK_URL` | Webhook Slack notifications |
| `GITHUB_TOKEN` | Auto (fourni par GitHub) |

---

## 📂 Fichiers d'environnement

### API Production (`.env.production`)
```bash
PAYMENTS_MODE=production
NOWPAYMENTS_API_KEY=prod_key
NOWPAYMENTS_IPN_SECRET=prod_secret
NOWPAYMENTS_API_URL=https://api.nowpayments.io/v1
NOWPAYMENTS_ENV=production
SUPABASE_SERVICE_ROLE_KEY=prod_key
```

### API Staging (`.env.staging`)
```bash
PAYMENTS_MODE=sandbox
NOWPAYMENTS_API_KEY=sandbox_key
NOWPAYMENTS_IPN_SECRET=sandbox_secret
NOWPAYMENTS_API_URL=https://api-sandbox.nowpayments.io/v1
NOWPAYMENTS_ENV=sandbox
```

### Frontend Production (`app/.env.production`)
```bash
VITE_SUPABASE_URL=https://eucsoooaannqhmizycqn.supabase.co
VITE_SUPABASE_ANON_KEY=prod_anon_key
VITE_API_URL=https://api.marinef-africa.org
VITE_APP_URL=https://marinef-africa.org
```

---

## 🚀 Commandes de déploiement rapides

### Déploiement manuel (SSH)
```bash
# API
ssh user@server
cd /var/www/marine-afrique-api
git pull origin main
npm ci --production
pm2 reload marine-afrique-api

# Frontend
ssh user@server
cd /var/www/marine-afrique-frontend
git pull origin main
npm ci && npm run build
pm2 reload marine-afrique-frontend
```

### Via Docker
```bash
# Production
docker-compose pull
docker-compose up -d --no-deps api
sleep 10
docker-compose up -d --no-deps frontend

# Staging
docker-compose -f docker-compose.yml -f docker-compose.staging.yml up -d
```

### Via PM2 (recommandé pour VPS)
```bash
# Sur le serveur
pm2 deploy ecosystem.config.js production
# ou
pm2 deploy ecosystem.config.js staging
```

---

## 🔒 Sécurité & Bonnes pratiques

### Variables sensibles
- **Jamais** dans le code / Git
- Stockées dans `.env` sur serveur (600 permissions)
- Secrets GitHub pour CI/CD
- `SUPABASE_SERVICE_ROLE_KEY` **jamais** côté frontend

### SSL/TLS
- Let's Encrypt via Certbot (renouvellement auto)
- HSTS, CSP, headers sécurité dans Nginx
- Redirect HTTP → HTTPS forcé

### Monitoring
- PM2 logs : `pm2 logs marine-afrique-api`
- Health checks : `/api/health` (API) + `/health` (Frontend)
- Alertes email via réconciliation (03:00 Africa/Abidjan)

---

## 📋 Checklist déploiement

### Avant déploiement
- [ ] Tests passent (`npm run lint` + `npm test`)
- [ ] Build réussit (`npm run build`)
- [ ] Variables `.env` mises à jour sur serveur
- [ ] Migration DB appliquée (`supabase db push`)
- [ ] Secrets GitHub à jour

### Après déploiement
- [ ] Health check API : `curl https://api.marinef-africa.org/api/health`
- [ ] Health check Frontend : `curl https://marinef-africa.org/health`
- [ ] Test don sandbox NOWPayments → webhook → `succeeded`
- [ ] Vérifier logs PM2 : `pm2 logs marine-afrique-api`
- [ ] Vérifier réconciliation 03h00 : logs `/var/log/pm2/`

---

## 📞 Support & Rollback

### Rollback API
```bash
pm2 stop marine-afrique-api
tar -xzf /var/backups/marine-afrique-api/api_backup_YYYYMMDD_HHMMSS.tar.gz -C /var/www/marine-afrique-api
pm2 start marine-afrique-api
```

### Rollback Frontend
```bash
pm2 stop marine-afrique-frontend
tar -xzf /var/backups/marine-afrique-frontend/frontend_backup_YYYYMMDD_HHMMSS.tar.gz -C /var/www/marine-afrique-frontend
pm2 start marine-afrique-frontend
```

### Rollback Docker
```bash
docker-compose down
# Modifier docker-compose.yml avec tag image précédente
docker-compose up -d
```

---

**Dernière mise à jour** : 2026-11-26  
**Version** : 1.0.0  
**Mainteneur** : Marine Foundation Africa Tech Team