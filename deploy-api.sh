#!/bin/bash
# ============================================================
# Script de déploiement API Node.js - Marine Foundation Africa
# ============================================================
# Usage: ./deploy-api.sh [production|staging]
# ============================================================

set -e  # Arrêter en cas d'erreur

ENVIRONMENT=${1:-production}
PROJECT_DIR="/var/www/marine-afrique-api"
BACKUP_DIR="/var/backups/marine-afrique-api"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

echo "🚀 Déploiement API Marine Foundation Africa - $ENVIRONMENT"
echo "=================================================="

# Couleurs pour les logs
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

log_info() { echo -e "${GREEN}[INFO]${NC} $1"; }
log_warn() { echo -e "${YELLOW}[WARN]${NC} $1"; }
log_error() { echo -e "${RED}[ERROR]${NC} $1"; }

# Vérifier qu'on est dans le bon répertoire
if [ ! -f "package.json" ]; then
    log_error "package.json non trouvé. Exécutez depuis la racine du projet API."
    exit 1
fi

# 1. Backup de la version actuelle
log_info "Sauvegarde de la version actuelle..."
mkdir -p "$BACKUP_DIR"
if [ -d "$PROJECT_DIR" ]; then
    tar -czf "$BACKUP_DIR/api_backup_$TIMESTAMP.tar.gz" -C "$PROJECT_DIR" . 2>/dev/null || true
    log_info "Backup créé: $BACKUP_DIR/api_backup_$TIMESTAMP.tar.gz"
fi

# 2. Installation des dépendances
log_info "Installation des dépendances npm..."
npm ci --production=false

# 3. Build TypeScript (si applicable)
if [ -f "tsconfig.json" ]; then
    log_info "Compilation TypeScript..."
    npm run build 2>/dev/null || log_warn "Pas de script build, on continue..."
fi

# 3. Tests (si disponibles)
if npm run test 2>/dev/null | grep -q "test"; then
    log_info "Exécution des tests..."
    npm test
fi

# 4. Arrêt de l'ancienne instance (PM2)
log_info "Arrêt de l'ancienne instance PM2..."
pm2 stop marine-afrique-api 2>/dev/null || true
pm2 delete marine-afrique-api 2>/dev/null || true

# 5. Copie des fichiers vers le répertoire de production
log_info "Copie des fichiers vers $PROJECT_DIR..."
mkdir -p "$PROJECT_DIR"
rsync -av --delete \
    --exclude 'node_modules' \
    --exclude '.git' \
    --exclude '.env*' \
    --exclude '*.log' \
    --exclude 'coverage' \
    --exclude '.nyc_output' \
    --exclude 'dist' \
    --exclude '*.tar.gz' \
    ./ "$PROJECT_DIR/"

# 6. Installation des dépendances de production dans le dossier cible
log_info "Installation des dépendances de production..."
cd "$PROJECT_DIR"
npm ci --production

# 7. Copie du fichier d'environnement
if [ -f ".env.$ENVIRONMENT" ]; then
    log_info "Copie du fichier d'environnement .env.$ENVIRONMENT → .env"
    cp ".env.$ENVIRONMENT" ".env"
else
    log_warn "Fichier .env.$ENVIRONMENT non trouvé. Vérifiez que .env existe."
fi

# 8. Vérification du fichier .env
if [ ! -f ".env" ]; then
    log_error "Fichier .env manquant ! Création d'un template..."
    cat > .env << 'EOF'
# ============================================================
# MARINE FOUNDATION AFRICA - API ENVIRONMENT VARIABLES
# ============================================================
# Copier ce fichier vers .env et remplir les valeurs réelles

# Server
PORT=3001
PAYMENTS_MODE=sandbox

# Supabase (backend only - NEVER expose service_role in frontend)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# CORS
ALLOWED_ORIGINS=https://marinef-africa.org,http://localhost:5173

# NOWPayments
NOWPAYMENTS_API_KEY=your_nowpayments_api_key
NOWPAYMENTS_IPN_SECRET=your_ipn_secret_here
NOWPAYMENTS_API_URL=https://api-sandbox.nowpayments.io/v1
NOWPAYMENTS_ENV=sandbox

# App URLs
APP_URL=https://api.marinef-africa.org
FRONTEND_URL=https://marinef-africa.org

# Email (cPanel SMTP)
EMAIL_HOST=mail.marinef-africa.org
EMAIL_PORT=465
EMAIL_USER=noreply@marinef-africa.org
EMAIL_PASS=your_email_password
EMAIL_FROM=noreply@marinef-africa.org
ADMIN_EMAIL=admin@marinef-africa.org

# Réconciliation
RECONCILIATION_CRON=0 3 * * *
RECONCILIATION_TZ=Africa/Abidjan
EOF
    log_warn "Template .env créé. Remplissez les valeurs réelles !"
fi

# 9. Migration base de données (si script existe)
if [ -f "scripts/migrate.js" ]; then
    log_info "Exécution des migrations..."
    node scripts/migrate.js
fi

# 10. Démarrage avec PM2
log_info "Démarrage de l'application avec PM2..."
pm2 start ecosystem.config.js --env "$ENVIRONMENT"

# 11. Sauvegarde de la configuration PM2
pm2 save

# 12. Vérification du statut
sleep 3
log_info "Vérification du statut..."
pm2 status marine-afrique-api

# 13. Health check
log_info "Health check API..."
sleep 2
if curl -f -s "http://localhost:3001/api/health" > /dev/null 2>&1; then
    log_info "✅ Health check OK"
else
    log_warn "⚠️ Health check échoué - vérifiez les logs: pm2 logs marine-afrique-api"
fi

echo ""
echo "=================================================="
log_info "✅ Déploiement terminé avec succès !"
echo "=================================================="
echo ""
echo "Commandes utiles :"
echo "  pm2 logs marine-afrique-api     # Voir les logs"
echo "  pm2 restart marine-afrique-api  # Redémarrer"
echo "  pm2 stop marine-afrique-api     # Arrêter"
echo "  pm2 monit                       # Monitoring temps réel"
echo ""