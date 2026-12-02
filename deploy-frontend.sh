#!/bin/bash
# ============================================================
# Script de déploiement Frontend Vite - Marine Foundation Africa
# ============================================================
# Usage: ./deploy-frontend.sh [production|staging]
# ============================================================

set -e

ENVIRONMENT=${1:-production}
PROJECT_DIR="/var/www/marine-afrique-frontend"
BACKUP_DIR="/var/backups/marine-afrique-frontend"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

echo "🚀 Déploiement Frontend Marine Foundation Africa - $ENVIRONMENT"
echo "=================================================="

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

log_info() { echo -e "${GREEN}[INFO]${NC} $1"; }
log_warn() { echo -e "${YELLOW}[WARN]${NC} $1"; }
log_error() { echo -e "${RED}[ERROR]${NC} $1"; }

# Vérifier qu'on est dans le bon répertoire
if [ ! -f "package.json" ]; then
    log_error "package.json non trouvé. Exécutez depuis la racine du projet frontend (app/)."
    exit 1
fi

# 1. Backup
log_info "Sauvegarde de la version actuelle..."
mkdir -p "$BACKUP_DIR"
if [ -d "$PROJECT_DIR" ]; then
    tar -czf "$BACKUP_DIR/frontend_backup_$TIMESTAMP.tar.gz" -C "$PROJECT_DIR" . 2>/dev/null || true
    log_info "Backup créé: $BACKUP_DIR/frontend_backup_$TIMESTAMP.tar.gz"
fi

# 2. Installation des dépendances
log_info "Installation des dépendances..."
npm ci

# 3. Build de production
log_info "Build de production Vite..."
npm run build

# 3b. Vérification du build
if [ ! -d "dist" ] || [ -z "$(ls -A dist)" ]; then
    log_error "Le dossier dist est vide ou inexistant !"
    exit 1
fi
log_info "Build réussi: $(du -sh dist | cut -f1)"

# 4. Arrêt de l'ancien serveur (si PM2)
log_info "Arrêt de l'ancien serveur frontend (PM2)..."
pm2 stop marine-afrique-frontend 2>/dev/null || true
pm2 delete marine-afrique-frontend 2>/dev/null || true

# 5. Copie vers le répertoire de production
log_info "Copie des fichiers vers $PROJECT_DIR..."
mkdir -p "$PROJECT_DIR"
rsync -av --delete dist/ "$PROJECT_DIR/"

# 5b. Copie du fichier .env
if [ -f ".env.$ENVIRONMENT" ]; then
    log_info "Copie .env.$ENVIRONMENT → $PROJECT_DIR/.env"
    cp ".env.$ENVIRONMENT" "$PROJECT_DIR/.env"
elif [ -f ".env" ]; then
    log_info "Copie .env → $PROJECT_DIR/.env"
    cp ".env" "$PROJECT_DIR/.env"
else
    log_warn "Aucun fichier .env trouvé. Création d'un template..."
    cat > "$PROJECT_DIR/.env" << 'EOF'
# ============================================================
# MARINE FOUNDATION AFRICA - FRONTEND ENVIRONMENT VARIABLES
# ============================================================

# Supabase (public anon key - safe for frontend)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here

# API Backend
VITE_API_URL=https://api.marinef-africa.org

# App
VITE_APP_URL=https://marinef-africa.org
EOF
    log_warn "Template .env créé dans $PROJECT_DIR/.env - Remplissez les valeurs réelles !"
fi

# 6. Configuration Nginx (si pas déjà fait)
NGINX_CONF="/etc/nginx/sites-available/marine-afrique-frontend"
if [ ! -f "$NGINX_CONF" ]; then
    log_info "Création de la configuration Nginx..."
    sudo tee "$NGINX_CONF" > /dev/null << 'EOF'
server {
    listen 80;
    listen [::]:80;
    server_name marinef-africa.org www.marinef-africa.org;

    # Redirect HTTP to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name marinef-africa.org www.marinef-africa.org;

    root /var/www/marine-afrique-frontend;
    index index.html;

    # SSL Certificates (Let's Encrypt / Certbot)
    ssl_certificate /etc/letsencrypt/live/marinef-africa.org/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/marinef-africa.org/privkey.pem;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Content-Security-Policy "default-src 'self' https: data: 'unsafe-inline' 'unsafe-eval';" always;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml application/json;

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        access_log off;
    }

    # SPA routing - fallback to index.html
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API proxy (si API sur même domaine)
    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
EOF
    sudo ln -sf "$NGINX_CONF" /etc/nginx/sites-enabled/
    sudo nginx -t && sudo systemctl reload nginx
    log_info "Configuration Nginx créée et rechargée"
fi

# 6. Certificat SSL (Let's Encrypt)
if ! sudo test -f /etc/letsencrypt/live/marinef-africa.org/fullchain.pem; then
    log_info "Génération du certificat SSL Let's Encrypt..."
    sudo certbot --nginx -d marinef-africa.org -d www.marinef-africa.org --non-interactive --agree-tos --email admin@marinef-africa.org --redirect
fi

# 7. Démarrage avec PM2 (serveur statique via serve)
log_info "Démarrage du serveur frontend avec PM2..."
cd "$PROJECT_DIR"
pm2 start npx --name marine-afrique-frontend -- serve -s . -l 3000 --cors

# 8. Sauvegarde PM2
pm2 save

# 9. Vérification
sleep 2
log_info "Vérification du statut..."
pm2 status marine-afrique-frontend

# Health check
sleep 2
if curl -f -s "http://localhost:3000" > /dev/null 2>&1; then
    log_info "✅ Health check OK - Frontend accessible sur port 3000"
else
    log_warn "⚠️ Health check échoué - Vérifiez: pm2 logs marine-afrique-frontend"
fi

echo ""
echo "=================================================="
echo -e "${GREEN}✅ Déploiement Frontend terminé avec succès !${NC}"
echo "=================================================="
echo ""
echo "Commandes utiles :"
echo "  pm2 logs marine-afrique-frontend     # Voir les logs"
echo "  pm2 restart marine-afrique-frontend  # Redémarrer"
echo "  pm2 stop marine-afrique-frontend     # Arrêter"
echo "  pm2 monit                            # Monitoring temps réel"
echo ""
echo "URLs :"
echo "  Frontend: https://marinef-africa.org"
echo "  API:      https://api.marinef-africa.org"