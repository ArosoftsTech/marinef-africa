# ============================================================
# MARINE FOUNDATION AFRICA - API Dockerfile
# ============================================================
# Multi-stage build pour image légère en production
# ============================================================

# ============================================================
# Stage 1: Build - Installation dépendances + build
# ============================================================
FROM node:20-alpine AS builder

WORKDIR /app

# Installer les dépendances de build
RUN apk add --no-cache python3 make g++

# Copier package.json et package-lock.json
COPY package*.json ./

# Installer toutes les dépendances (dev + prod)
RUN npm ci

# Copier le code source
COPY . .

# Build TypeScript (si applicable)
# RUN npm run build

# ============================================================
# Stage 2: Production - Image finale légère
# ============================================================
FROM node:20-alpine AS production

# Métadonnées
LABEL maintainer="Marine Foundation Africa <tech@marinef-africa.org>"
LABEL description="Marine Foundation Africa API - NOWPayments Webhook Handler"
LABEL version="1.0.0"

# Installer dumb-init pour gestion correcte des signaux
RUN apk add --no-cache dumb-init

# Créer utilisateur non-root
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001 -G nodejs

WORKDIR /app

# Copier package.json et package-lock.json
COPY package*.json ./

# Installer SEULEMENT les dépendances de production
RUN npm ci --omit=dev && npm cache clean --force

# Copier le code source depuis le builder
COPY --from=builder /app ./

# Changer propriétaire
RUN chown -R nodejs:nodejs /app

# Passer à l'utilisateur non-root
USER nodejs

# Exposer le port
EXPOSE 3001

# Variables d'environnement par défaut
ENV NODE_ENV=production \
    PORT=3001 \
    PAYMENTS_MODE=production

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:3001/api/health || exit 1

# Utiliser dumb-init pour gestion correcte des signaux
ENTRYPOINT ["dumb-init", "--"]

# Commande de démarrage
CMD ["node", "server.js"]