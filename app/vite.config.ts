import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';
import { appVersionPlugin } from './build/appVersionPlugin';

/// <reference types="vitest/config" />
export default defineConfig(() => {
  return {
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      css: false,
      coverage: {
        provider: 'v8',
        all: true,
        reporter: ['text', 'text-summary', 'lcov'],
        reportsDirectory: './coverage',
        exclude: [
          'coverage/**',
          'dist/**',
          '**/*.d.ts',
          '**/*.test.{ts,tsx}',
          '**/*.spec.{ts,tsx}',
          '**/test/**',
          '**/node_modules/**',
        ],
      },
    },
    plugins: [react(), tailwindcss(), appVersionPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      chunkSizeWarningLimit: 800,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              // Leaflet (cartographie)
              if (id.includes('leaflet')) {
                return 'vendor-leaflet';
              }
              // Recharts + D3 (graphiques)
              if (id.includes('recharts') || id.includes('d3') || id.includes('victory')) {
                return 'vendor-recharts';
              }
              // Motion (animations)
              if (id.includes('motion') || id.includes('framer-motion')) {
                return 'vendor-motion';
              }
              // React core
              if (id.includes('react-dom') || id.includes('react/') || id.includes('scheduler')) {
                return 'vendor-react';
              }
              // Supabase
              if (id.includes('@supabase')) {
                return 'vendor-supabase';
              }
              // Lucide icons (très volumineux)
              if (id.includes('lucide-react')) {
                return 'vendor-lucide';
              }
              // dompurify (XSS sanitization, chargé dynamiquement)
              if (id.includes('dompurify')) {
                return 'vendor-sanitize';
              }
              // html2pdf + jspdf (PDF generation, chargé dynamiquement)
              if (id.includes('html2pdf') || id.includes('jspdf')) {
                return 'vendor-pdf';
              }
              // Stripe
              if (id.includes('@stripe')) {
                return 'vendor-stripe';
              }
              // Google GenAI
              if (id.includes('@google/genai')) {
                return 'vendor-ai';
              }
              // Tout le reste des vendors
              return 'vendor-core';
            }
          }
        }
      }
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
      // Dev : proxy de l'API Express (sync Supabase) — en prod, VITE_API_URL pointe
      // directement vers le serveur ou le reverse-proxy expose /api sur le même domaine.
      proxy: {
        '/api': {
          target: `http://localhost:${process.env.API_PORT || 5000}`,
          changeOrigin: true,
        },
      },
    },
  };
});
