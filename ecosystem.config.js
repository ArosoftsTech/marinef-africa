module.exports = {
  apps: [
    // ============================================================
    // API Node.js - Marine Foundation Africa
    // ============================================================
    {
      name: 'marine-afrique-api',
      script: 'server.js',
      cwd: '/var/www/marine-afrique-api',
      instances: 'max',              // Utiliser tous les cœurs CPU
      exec_mode: 'cluster',          // Mode cluster pour performance
      watch: false,                  // Pas de watch en production
      ignore_watch: ['node_modules', 'logs', '*.log', '.git'],
      env: {
        NODE_ENV: 'production',
        PORT: 3001,
        PAYMENTS_MODE: 'production',
        // Les variables sensibles sont dans le .env sur le serveur
      },
      env_staging: {
        NODE_ENV: 'staging',
        PORT: 3001,
        PAYMENTS_MODE: 'sandbox',
      },
      // Configuration des logs
      log_file: '/var/log/pm2/marine-afrique-api.log',
      error_file: '/var/log/pm2/marine-afrique-api-error.log',
      out_file: '/var/log/pm2/marine-afrique-api-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      max_memory_restart: '500M',    // Redémarrage si mémoire > 500MB
      min_uptime: '10s',             // Temps minimum avant redémarrage
      max_restarts: 10,              // Max 10 redémarrages en 10 min
      restart_delay: 5000,           // Délai 5s entre redémarrages
      // Health check
      listen_timeout: 10000,
      kill_timeout: 5000,
      // Variables d'environnement supplémentaires
      env: {
        NODE_ENV: 'production',
        PAYMENTS_MODE: 'production',
      },
    },

    // ============================================================
    // Frontend Vite - Serveur statique (serve)
    // ============================================================
    {
      name: 'marine-afrique-frontend',
      script: 'npx',
      args: 'serve -s . -l 3000 --cors',
      cwd: '/var/www/marine-afrique-frontend',
      instances: 1,
      exec_mode: 'fork',
      watch: false,
      env: {
        NODE_ENV: 'production',
      },
      env_staging: {
        NODE_ENV: 'staging',
      },
      log_file: '/var/log/pm2/marine-afrique-frontend.log',
      error_file: '/var/log/pm2/marine-afrique-frontend-error.log',
      out_file: '/var/log/pm2/marine-afrique-frontend-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      max_memory_restart: '200M',
      min_uptime: '10s',
      max_restarts: 5,
      restart_delay: 3000,
      kill_timeout: 3000,
    },

    // ============================================================
    // Réconciliation quotidienne (cron job via PM2)
    // ============================================================
    {
      name: 'marine-afrique-reconciliation',
      script: 'reconciliation.js',
      cwd: '/var/www/marine-afrique-api',
      instances: 1,
      exec_mode: 'fork',
      cron_restart: '0 3 * * *',  // Tous les jours à 03:00
      env: {
        NODE_ENV: 'production',
        RECONCILIATION_CRON: '0 3 * * *',
        RECONCILIATION_TZ: 'Africa/Abidjan',
      },
      log_file: '/var/log/pm2/marine-afrique-reconciliation.log',
      error_file: '/var/log/pm2/marine-afrique-reconciliation-error.log',
      out_file: '/var/log/pm2/marine-afrique-reconciliation-out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      max_memory_restart: '200M',
      // Ne pas redémarrer automatiquement - c'est un cron
      autorestart: false,
    },
  ],

  // Configuration globale PM2
  deploy: {
    production: {
      user: 'ubuntu',
      host: 'marinef-africa.org',
      ref: 'origin/main',
      repo: 'git@github.com:marine-foundation/marine-afrique.git',
      path: '/var/www/marine-afrique',
      'pre-deploy-local': 'npm run build',
      'post-deploy': 'npm ci && pm2 reload ecosystem.config.js --env production',
      'pre-setup': 'mkdir -p /var/www/marine-afrique-api /var/www/marine-afrique-frontend /var/log/pm2',
    },
    staging: {
      user: 'ubuntu',
      host: 'staging.marinef-africa.org',
      ref: 'origin/develop',
      repo: 'git@github.com:marine-foundation/marine-afrique.git',
      path: '/var/www/marine-afrique-staging',
      'pre-deploy-local': 'npm run build',
      'post-deploy': 'npm ci && pm2 reload ecosystem.config.js --env staging',
    },
  },
};