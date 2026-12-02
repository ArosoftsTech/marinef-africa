import express from 'express';
import cors from 'cors';
import multer from 'multer';
import dotenv from 'dotenv';
import fs from 'fs';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import sharp from 'sharp';
import { fileURLToPath } from 'url';
import path from 'path';
import { supabase } from './supabaseClient.js';
import { registerPaymentRoutes } from './payments.js';
import { registerAdminDonationRoutes } from './adminDonations.js';
import { initReconciliation } from './reconciliation.js';

export { supabase };

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Derrière Apache / LiteSpeed / Passenger (cPanel), faire confiance au premier proxy
// pour que req.ip et express-rate-limit fonctionnent sans erreur X-Forwarded-For.
app.set('trust proxy', 1);

// ============================================================
// SECURITY: HTTP Security Headers (Helmet)
// ============================================================
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// ============================================================
// SECURITY: CORS — Restricted to known origins only
// ============================================================
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);

// Always include localhost for development
const DEFAULT_ORIGINS = [
  'http://localhost:3000',
  'http://localhost:5173',
];

const ALL_ALLOWED_ORIGINS = [...new Set([...DEFAULT_ORIGINS, ...ALLOWED_ORIGINS])];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (server-to-server, curl, mobile apps)
    if (!origin) return callback(null, true);
    if (ALL_ALLOWED_ORIGINS.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`Origine non autorisée: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key', 'Accept'],
}));

// ============================================================
// Supabase Client — importé depuis supabaseClient.js
// (instance unique partagée avec la réconciliation planifiée)
// ============================================================

// ============================================================
// SECURITY: Table whitelist — prevents injection of arbitrary table names
// Deux niveaux d'accès :
//  - PUBLIC_TABLES  : lisibles sans authentification (contenu vitrine)
//  - PROTECTED_TABLES : données personnelles/sensibles — lecture ADMIN uniquement
// ============================================================
const PUBLIC_TABLES = new Set([
  'projects',
  'blog_posts',
  'partners',
  'hero_slides',
  'campaign_stats',
  'africa_countries',
  'reports',
  'organigram_members',
  'governance_council',
  'timeline_events',
  // Contenu vitrine public (les 8 organes diplomatiques sont affichés
  // publiquement sur la page Entités — lecture publique comme en RLS)
  'diplomatic_entities',
  // ── Phase 1 : contenus éditoriaux admin (lecture publique, écriture admin) ──
  'mission_axes',
  'testimonials',
  'charte_impact',
  'pages_libres',
  'settings',
  // ── Phase 3 : chiffres clés, indicateurs d'impact et barres de progression ──
  'impact_stats',
  'impact_metrics',
  'impact_progress',
]);

// Données sensibles (PII, finance, terrain) — jamais exposées anonymement
const PROTECTED_TABLES = new Set([
  'ngo_members',
  'country_leaders',
  'ngo_reports',
  'ngo_tasks',
  'field_surveys',
  'mission_orders',
  'member_cards',
  'card_requests',
  'transactions',
  'join_requests',
  'contact_messages',
  'member_profiles',
  'diplomatic_profiles',
  'entity_edit_history',
  // ── Phase 1 : journal d'audit — lecture super_admin uniquement ──
  'audit_log',
]);

const ALLOWED_TABLES = new Set([...PUBLIC_TABLES, ...PROTECTED_TABLES]);

// ============================================================
// SECURITY: Upload — Phase 1 : images JPG/PNG/WebP/SVG 5 Mo max, PDF 20 Mo max
// ============================================================
const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
  'application/pdf',
];

const IMAGE_MAX_BYTES = 5 * 1024 * 1024;   // 5 Mo pour les images
const PDF_MAX_BYTES = 20 * 1024 * 1024;    // 20 Mo pour les PDF

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: PDF_MAX_BYTES, // plafond global ; le filtre affine par type
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      cb(new Error(`Type de fichier non autorisé: ${file.mimetype}`));
      return;
    }
    cb(null, true);
  },
});

// Le corps brut est conservé pour vérifier les signatures des webhooks
// (Stripe signe les octets exacts reçus, pas le JSON re-sérialisé).
app.use(express.json({
  limit: '2mb',
  verify: (req, _res, buf) => {
    req.rawBody = Buffer.from(buf);
  },
}));

// ============================================================
// PAIEMENTS — carte (Stripe), PayPal, virement, cryptomonnaies.
// Enregistrés avant le limiteur global : les webhooks des passerelles
// ne doivent pas être bloqués. Les routes d'initiation possèdent leur
// propre limiteur anti-abus dans payments.js.
// ============================================================
registerPaymentRoutes(app);

// ============================================================
// SECURITY: Rate Limiters
// ============================================================

// Limiteur pour les routes NON authentifiées — les utilisateurs connectés
// (req.user défini par authenticateToken) sont exemptés.
// Les limiters spécifiques (auth, signup, upload, public profile) ont
// des seuils plus bas et prennent le relais sur les routes sensibles.
// express-rate-limit cumule les compteurs : le premier limiter qui
// atteint son seuil rejette la requête.
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 200,                   // 200 req / 15 min = ~13 req/min en moyenne
  // Exempte les utilisateurs authentifiés (req.user défini par authenticateToken)
  skip: (req) => req.user !== undefined || req.ip === '127.0.0.1' || req.ip === '::1' || req.ip === '::ffff:127.0.0.1' || req.hostname === 'localhost',
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Trop de requêtes. Veuillez réessayer dans 15 minutes.' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Trop de tentatives. Veuillez réessayer dans 15 minutes.' },
});

const signupLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Trop de créations de compte. Veuillez réessayer dans 1 heure.' },
});

const uploadLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Trop d\'uploads. Veuillez réessayer dans 10 minutes.' },
});

const publicProfileLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 60,                   // 60 requêtes / 15 min = 1 toutes les 15s en moyenne
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Trop de requêtes. Veuillez réessayer plus tard.' },
});

// ============================================================
// AUTHENTICATION MIDDLEWARE (appliqué AVANT le global limiter
// pour permettre l'exemption des utilisateurs authentifiés)
// Only accepts valid Supabase JWT tokens — anon key is NOT
// accepted for write operations (it is public and provides no real auth).
// ============================================================
async function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (authHeader) {
    const token = authHeader.split(' ')[1];
    if (token) {
      try {
        const { data: { user }, error } = await supabase.auth.getUser(token);
        if (!error && user) {
          req.user = user;

          // ── Rôle : SOURCE DE VÉRITÉ = table `members` (via service_role) ──
          // ⚠️ SÉCURITÉ : on ne fait JAMAIS confiance à `user_metadata.role` :
          // ce claim est modifiable par l'utilisateur lui-même via
          // supabase.auth.updateUser({ data: { role: 'admin' } }) → escalade de privilèges.
          // L'autorisation doit venir soit de la table `members` (rôle attribué
          // par un admin), soit de `app_metadata` (non modifiable par l'utilisateur).
          req.userRole = 'member';
          try {
            const { data: member } = await supabase
              .from('members')
              .select('role, status')
              .eq('auth_user_id', user.id)
              .maybeSingle();
            if (member && member.status === 'actif' && ['direction', 'president'].includes(member.role)) {
              req.userRole = 'admin';
            }
          } catch (err) {
            console.error('[API Auth] Error resolving member role:', err.message);
          }
          // Fallback : app_metadata.role (défini uniquement par l'admin, non
          // modifiable côté client). N'accepte que la valeur exacte 'admin'.
          if (req.userRole !== 'admin' && user?.app_metadata?.role === 'admin') {
            req.userRole = 'admin';
          }
        }
      } catch (err) {
        console.error('[API Auth] Error resolving user token:', err.message);
      }
    }
  }
  next();
}

/**
 * Middleware qui refuse l'accès si l'utilisateur n'est pas authentifié.
 */
function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentification requise' });
  }
  next();
}

/**
 * Middleware qui refuse l'accès si l'utilisateur n'est pas admin.
 * À utiliser sur les endpoints d'écriture (POST /api/data, upload, delete)
 * et sur la lecture des tables protégées.
 *
 * Pour promouvoir un utilisateur en admin (source de vérité = table members) :
 *   UPDATE public.members
 *   SET role = 'direction', status = 'actif'
 *   WHERE email = 'admin@example.com';
 */
function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentification requise' });
  }
  if (req.userRole !== 'admin') {
    return res.status(403).json({ error: 'Accès refusé : droits administrateur requis' });
  }
  next();
}

// ============================================================
// AUDIT LOG — journalisation de toutes les modifications admin
// Échoue silencieusement (log console) : l'audit ne doit jamais
// bloquer l'opération métier qu'il trace.
// ============================================================
async function logAudit({ tableName, recordId, action, oldValues = {}, newValues = {}, req }) {
  try {
    await supabase.from('audit_log').insert({
      table_name: tableName,
      record_id: String(recordId ?? ''),
      action,
      old_values: oldValues,
      new_values: newValues,
      edited_by: req?.user?.email || null,
      ip_address: req?.ip || null,
      user_agent: typeof req?.headers?.['user-agent'] === 'string'
        ? req.headers['user-agent'].substring(0, 300)
        : null,
    });
  } catch (err) {
    console.error('[API Audit] Failed to write audit entry:', err.message);
  }
}

// ============================================================
// HEALTH CHECK / RACINE (requis par cPanel Setup Node.js App)
// Placé avant authenticateToken et globalLimiter pour répondre
// immédiatement en 200 OK sur https://api.marinef-africa.org/
// ============================================================
app.get(['/', '/health', '/api/health'], (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'marinef-api',
    timestamp: new Date().toISOString(),
  });
});

app.use(authenticateToken);

// Applique le global limiter APRÈS authenticateToken pour
// pouvoir exempter les utilisateurs authentifiés.
// Les limiters spécifiques sur chaque route s'ajoutent par-dessus.
app.use(globalLimiter);

// ============================================================
// ADMIN — journal réel des dons (lecture seule, export CSV).
// `requireAdmin` s'appuie sur req.userRole résolu par authenticateToken.
// ============================================================
registerAdminDonationRoutes(app, requireAdmin);

// ============================================================
// AUTHENTICATION PROXY ENDPOINTS
// ============================================================

app.post('/api/auth/login', authLimiter, async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  // Basic email format validation
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Format email invalide' });
  }
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur interne' });
  }
});

app.post('/api/auth/signup', signupLimiter, async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Format email invalide' });
  }
  if (typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ error: 'Le mot de passe doit contenir au moins 8 caractères' });
  }
  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name: String(name || '').substring(0, 100), role: 'member' } }
    });
    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur interne' });
  }
});

app.post('/api/auth/reset-password', authLimiter, async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email is required' });
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Format email invalide' });
  }
  try {
    // Always return success to prevent email enumeration
    await supabase.auth.resetPasswordForEmail(email);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur interne' });
  }
});

app.get('/api/auth/user', (req, res) => {
  if (!req.user) return res.status(401).json({ error: 'Not authenticated' });
  res.json({ user: req.user });
});

// ============================================================
// AUTH STATUS — retourne le rôle VÉRIFIÉ côté serveur
// (utilisé par le frontend pour gater l'accès admin)
// ============================================================
app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({
    user: req.user,
    role: req.userRole,
    isAdmin: req.userRole === 'admin',
  });
});

// ============================================================
// DATA ROUTING (GENERIC DB CRUD)
// ============================================================

// Allowed order columns per table (prevents SQL injection via order param)
const ALLOWED_ORDER_COLUMNS = new Set([
  'id', 'created_at', 'updated_at', 'sort_order', 'date', 'issued_date',
  'requested_date', 'created_date', 'order_number', 'title', 'name',
]);

app.get('/api/data/:table', async (req, res) => {
  const { table } = req.params;

  // SECURITY: Validate table name against whitelist
  if (!ALLOWED_TABLES.has(table)) {
    return res.status(400).json({ error: 'Table non autorisée' });
  }

  // SECURITY: Les tables protégées (données personnelles, finance, terrain)
  // exigent un JWT admin — sinon exposition anonyme de données sensibles.
  if (PROTECTED_TABLES.has(table) && req.userRole !== 'admin') {
    return res.status(403).json({ error: 'Accès refusé : données protégées' });
  }

  const { order, desc } = req.query;

  try {
    let query = supabase.from(table).select('*');

    if (order) {
      // SECURITY: Validate order column against whitelist
      if (!ALLOWED_ORDER_COLUMNS.has(String(order))) {
        return res.status(400).json({ error: 'Colonne de tri non autorisée' });
      }
      query = query.order(String(order), { ascending: desc !== 'true' });
    }

    const { data, error } = await query;
    if (error) return res.status(500).json({ error: 'Erreur base de données' });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur interne' });
  }
});

app.post('/api/data/:table', requireAdmin, async (req, res) => {
  // SECURITY: Requires admin JWT — anon key or non-admin are rejected by requireAdmin

  const { table } = req.params;

  // SECURITY: Validate table name against whitelist
  if (!ALLOWED_TABLES.has(table)) {
    return res.status(400).json({ error: 'Table non autorisée' });
  }

  const items = req.body;
  const itemsArray = Array.isArray(items) ? items : [items];

  // SECURITY: Limit batch size
  if (itemsArray.length > 500) {
    return res.status(400).json({ error: 'Trop d\'enregistrements par requête (max 500)' });
  }

  try {
    const { data, error } = await supabase.from(table).upsert(itemsArray);
    if (error) return res.status(500).json({ error: 'Erreur base de données' });

    // Sync deleted rows (remove items from DB not present in the frontend list)
    const currentIds = itemsArray.map(item => item.id).filter(Boolean);
    if (currentIds.length > 0 && Array.isArray(items)) {
      const { data: existing, error: fetchErr } = await supabase.from(table).select('id');
      if (!fetchErr && existing) {
        const currentIdSet = new Set(currentIds);
        const idsToDelete = existing
          .map(row => row.id)
          .filter(id => !currentIdSet.has(id));

        if (idsToDelete.length > 0) {
          const { error: delErr } = await supabase.from(table).delete().in('id', idsToDelete);
          if (delErr) console.error(`[API Sync] Failed to delete orphaned rows:`, delErr.message);
          else {
            // AUDIT : suppression des lignes orphelines
            for (const deletedId of idsToDelete) {
              await logAudit({ tableName: table, recordId: deletedId, action: 'DELETE', req });
            }
          }
        }
      }
    }

    // AUDIT : upsert (une entrée par enregistrement modifié)
    for (const item of itemsArray) {
      await logAudit({
        tableName: table,
        recordId: item?.id,
        action: 'UPSERT',
        newValues: { title: item?.title || item?.name || null },
        req,
      });
    }

    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur interne' });
  }
});

// ============================================================
// MEDIA UPLOAD / STORAGE PROXY
// ============================================================

app.post('/api/upload', uploadLimiter, requireAdmin, upload.single('file'), async (req, res) => {
  // SECURITY: Requires admin JWT

  const file = req.file;
  const { path: filePath } = req.body;

  if (!file) return res.status(400).json({ error: 'No file uploaded' });
  if (!filePath) return res.status(400).json({ error: 'Upload path is required' });

  // SECURITY: Validate file path — prevent path traversal
  let sanitizedPath = String(filePath)
    .replace(/\.\./g, '')
    .replace(/^\/+/, '')
    .substring(0, 500);

  if (!sanitizedPath || sanitizedPath !== filePath.replace(/^\/+/, '')) {
    return res.status(400).json({ error: 'Chemin de fichier invalide' });
  }

  // SECURITY: Limite de taille par type (file.size fiable ici, après lecture)
  const maxBytes = file.mimetype === 'application/pdf' ? PDF_MAX_BYTES : IMAGE_MAX_BYTES;
  if (file.size > maxBytes) {
    const maxMo = Math.round(maxBytes / (1024 * 1024));
    return res.status(413).json({ error: `Fichier trop volumineux (max ${maxMo} Mo pour ce type)` });
  }

  try {
    // ── Conversion WebP : les images matricielles (JPEG/PNG) sont
    // recompressées en WebP qualité 82 pour alléger le stockage.
    // SVG (vectoriel) et PDF sont stockés tels quels.
    let fileBuffer = file.buffer;
    let mimeType = file.mimetype;
    let width = null;
    let height = null;

    if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/png') {
      const metadata = await sharp(file.buffer).metadata();
      width = metadata.width ?? null;
      height = metadata.height ?? null;
      fileBuffer = await sharp(file.buffer)
        .webp({ quality: 82 })
        .toBuffer();
      mimeType = 'image/webp';
      // Extension .webp dans le chemin de stockage
      sanitizedPath = sanitizedPath.replace(/\.(jpe?g|png)$/i, '.webp');
    } else if (file.mimetype.startsWith('image/')) {
      const metadata = await sharp(file.buffer).metadata();
      width = metadata.width ?? null;
      height = metadata.height ?? null;
    }

    const { data: uploadData, error } = await supabase.storage
      .from('medias')
      .upload(sanitizedPath, fileBuffer, {
        contentType: mimeType,
        upsert: true
      });

    if (error) return res.status(500).json({ error: 'Erreur lors de l\'upload' });

    const { data: { publicUrl } } = supabase.storage
      .from('medias')
      .getPublicUrl(sanitizedPath);

    // ── Enregistrement en médiathèque (catalogue admin)
    // Non bloquant : si la table n'existe pas encore (migration 008 non
    // appliquée), l'upload reste fonctionnel.
    try {
      await supabase.from('media_library').insert({
        url: publicUrl,
        storage_path: sanitizedPath,
        filename: file.originalname,
        mime_type: mimeType,
        size_bytes: fileBuffer.length,
        width,
        height,
        folder: sanitizedPath.split('/')[0] || 'medias',
        uploaded_by: req.user?.email || null,
      });
    } catch (mediaErr) {
      console.error('[API Upload] media_library registration failed:', mediaErr.message);
    }

    // AUDIT
    await logAudit({
      tableName: 'media_library',
      recordId: sanitizedPath,
      action: 'MEDIA_UPLOAD',
      newValues: { url: publicUrl, filename: file.originalname, mime_type: mimeType },
      req,
    });

    res.json({ publicUrl });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur interne' });
  }
});

app.post('/api/upload/delete', requireAdmin, async (req, res) => {
  // SECURITY: Requires admin JWT

  const { url } = req.body;
  if (!url) return res.status(400).json({ error: 'File URL is required' });
  if (typeof url !== 'string') return res.status(400).json({ error: 'URL invalide' });

  try {
    const match = url.match(/\/storage\/v1\/object\/public\/medias\/(.+)/);
    if (!match) {
      return res.json({ success: true, message: 'Not a Supabase storage URL' });
    }

    const filePath = decodeURIComponent(match[1]);

    // SECURITY: Prevent path traversal in delete path
    if (filePath.includes('..')) {
      return res.status(400).json({ error: 'Chemin invalide' });
    }

    const { error } = await supabase.storage.from('medias').remove([filePath]);

    if (error) return res.status(500).json({ error: 'Erreur lors de la suppression' });

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur interne' });
  }
});

// ============================================================
// MEDIA LIBRARY — catalogue des médias (admin uniquement)
// ============================================================

// Tables de contenu dans lesquelles chercher les références à un média
// avant d'autoriser sa suppression (suppression protégée).
const MEDIA_USAGE_TABLES = [
  'projects', 'blog_posts', 'partners', 'hero_slides', 'reports',
  'organigram_members', 'governance_council', 'timeline_events',
  'diplomatic_entities', 'africa_countries', 'country_leaders', 'members',
  'mission_axes', 'testimonials', 'charte_impact', 'pages_libres', 'settings',
];

app.get('/api/media', requireAdmin, async (req, res) => {
  // SECURITY: Requires admin JWT

  const { search, folder, limit, offset } = req.query;
  const maxLimit = Math.min(parseInt(String(limit)) || 100, 500);
  const safeOffset = Math.max(parseInt(String(offset)) || 0, 0);

  try {
    let query = supabase
      .from('media_library')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(safeOffset, safeOffset + maxLimit - 1);

    if (folder && typeof folder === 'string' && folder.length <= 100) {
      query = query.eq('folder', folder);
    }
    if (search && typeof search === 'string' && search.trim()) {
      // Recherche sur le nom de fichier ou l'alt text (échappement des jokers)
      const term = search.trim().replace(/[%_]/g, '\\$&');
      query = query.or(`filename.ilike.%${term}%,alt_fr.ilike.%${term}%,alt_en.ilike.%${term}%`);
    }

    const { data, error, count } = await query;
    if (error) return res.status(500).json({ error: 'Erreur base de données' });

    res.json({ items: data, total: count ?? data.length, limit: maxLimit, offset: safeOffset });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur interne' });
  }
});

app.patch('/api/media/:id', requireAdmin, async (req, res) => {
  // SECURITY: Requires admin JWT — met à jour alt text et point focal

  const { id } = req.params;
  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
    return res.status(400).json({ error: 'Identifiant invalide' });
  }

  // Validation manuelle : champs autorisés uniquement
  const allowed = {};
  if (typeof req.body.alt_fr === 'string') allowed.alt_fr = req.body.alt_fr.substring(0, 500);
  if (typeof req.body.alt_en === 'string') allowed.alt_en = req.body.alt_en.substring(0, 500);
  if (typeof req.body.focal_x === 'number' && req.body.focal_x >= 0 && req.body.focal_x <= 1) allowed.focal_x = req.body.focal_x;
  if (typeof req.body.focal_y === 'number' && req.body.focal_y >= 0 && req.body.focal_y <= 1) allowed.focal_y = req.body.focal_y;

  if (Object.keys(allowed).length === 0) {
    return res.status(400).json({ error: 'Aucun champ valide à mettre à jour' });
  }

  try {
    const { data, error } = await supabase
      .from('media_library')
      .update(allowed)
      .eq('id', id)
      .select()
      .single();

    if (error) return res.status(500).json({ error: 'Erreur base de données' });
    if (!data) return res.status(404).json({ error: 'Média non trouvé' });

    await logAudit({ tableName: 'media_library', recordId: id, action: 'MEDIA_UPDATE', newValues: allowed, req });
    res.json({ success: true, media: data });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur interne' });
  }
});

app.delete('/api/media/:id', requireAdmin, async (req, res) => {
  // SECURITY: Requires admin JWT — suppression protégée : refuse si le média
  // est encore référencé dans une table de contenu.

  const { id } = req.params;
  if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
    return res.status(400).json({ error: 'Identifiant invalide' });
  }

  try {
    const { data: media, error: fetchErr } = await supabase
      .from('media_library')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchErr || !media) return res.status(404).json({ error: 'Média non trouvé' });

    // ── Vérification d'usage : scan des tables de contenu
    const usedIn = [];
    for (const tableName of MEDIA_USAGE_TABLES) {
      try {
        const { data: rows } = await supabase.from(tableName).select('*').limit(1000);
        if (!rows) continue;
        const found = rows.some(row => JSON.stringify(row).includes(media.url));
        if (found) usedIn.push(tableName);
      } catch (scanErr) {
        // Table absente ou inaccessible → on l'ignore (la vérification saute,
        // mais la suppression storage reste tracée dans l'audit)
        console.error(`[API Media] Usage scan failed for ${tableName}:`, scanErr.message);
      }
    }

    if (usedIn.length > 0) {
      return res.status(409).json({
        error: 'Média encore utilisé — suppression refusée',
        usedIn,
      });
    }

    // ── Suppression du fichier storage
    if (media.storage_path && !media.storage_path.includes('..')) {
      const { error: delErr } = await supabase.storage.from('medias').remove([media.storage_path]);
      if (delErr) console.error('[API Media] Storage delete failed:', delErr.message);
    }

    // ── Suppression de la ligne catalogue
    const { error: rowErr } = await supabase.from('media_library').delete().eq('id', id);
    if (rowErr) return res.status(500).json({ error: 'Erreur base de données' });

    await logAudit({ tableName: 'media_library', recordId: id, action: 'MEDIA_DELETE', oldValues: { url: media.url }, req });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur interne' });
  }
});

// ============================================================
// AUDIT LOG — consultation du journal (admin uniquement)
// ============================================================

app.get('/api/audit-log', requireAdmin, async (req, res) => {
  // SECURITY: Requires admin JWT

  const { table, action, limit, offset } = req.query;
  const maxLimit = Math.min(parseInt(String(limit)) || 50, 200);
  const safeOffset = Math.max(parseInt(String(offset)) || 0, 0);

  try {
    let query = supabase
      .from('audit_log')
      .select('*', { count: 'exact' })
      .order('edited_at', { ascending: false })
      .range(safeOffset, safeOffset + maxLimit - 1);

    if (table && typeof table === 'string' && table.length <= 100) {
      query = query.eq('table_name', table);
    }
    if (action && typeof action === 'string' && action.length <= 50) {
      query = query.eq('action', action);
    }

    const { data, error, count } = await query;
    if (error) return res.status(500).json({ error: 'Erreur base de données' });

    res.json({ items: data, total: count ?? data.length, limit: maxLimit, offset: safeOffset });
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur interne' });
  }
});

// ============================================================
// PUBLIC PROFILE ENDPOINT — accessible sans authentification
// Retourne les infos publiques d'un membre à partir de sa carte
// ============================================================

const ALLOWED_PUBLIC_FIELDS = [
  'id', 'card_number', 'member_name', 'member_role', 'photo_url',
  'valid_from', 'valid_until', 'status', 'notes'
];

const ROLE_LABELS = {
  moderator: 'Modérateur', agent: 'Agent de Terrain', member: 'Membre ONG',
  cooperative: 'Coopérative', president: 'Président', leadership: 'Direction',
  investigator: 'Enquêteur Certifié', diplomate: 'Diplomate',
  representant_region: 'Représentant Régional',
};

app.get('/api/public/profile/:cardId', publicProfileLimiter, async (req, res) => {
  const { cardId } = req.params;

  // Validation basique : l'ID doit être alphanumérique (UUID ou card_xxx)
  if (!cardId || typeof cardId !== 'string' || !/^[a-zA-Z0-9_-]+$/.test(cardId)) {
    return res.status(400).json({ error: 'Identifiant de carte invalide' });
  }

  try {
    // 1. Chercher la carte membre
    const { data: card, error } = await supabase
      .from('member_cards')
      .select('*')
      .eq('id', cardId)
      .single();

    if (error || !card) {
      // Fallback vers la carte depuis localStorage si Supabase n'est pas dispo
      return res.status(404).json({ error: 'Profil non trouvé' });
    }

    // 2. Vérifier le statut
    const isExpired = card.valid_until && new Date(card.valid_until) < new Date();
    const profileStatus = isExpired ? 'expired' : card.status;

    // 3. Construire la réponse publique (champs sélectionnés uniquement)
    const publicProfile = {
      id: card.id,
      cardNumber: card.card_number,
      memberName: card.member_name,
      memberRole: card.member_role,
      roleLabel: ROLE_LABELS[card.member_role] || card.member_role,
      photoUrl: card.photo_url || '',
      validFrom: card.valid_from || '',
      validUntil: card.valid_until || '',
      status: profileStatus,
      isExpired: !!isExpired,
      notes: card.notes || '',
    };

    res.json(publicProfile);
  } catch (err) {
    console.error('[API Public Profile] Error:', err.message);
    res.status(500).json({ error: 'Erreur serveur interne' });
  }
});

// ============================================================
// Global Error Handler (prevents stack trace leakage)
// ============================================================
app.use((err, req, res, _next) => {
  // Log internally but don't expose details to client
  console.error('[API Error]', err.message);
  if (err.message?.includes('Trop de')) {
    return res.status(429).json({ error: err.message });
  }
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({ error: 'Fichier trop volumineux (max 10 Mo)' });
  }
  if (err.message?.includes('non autorisé')) {
    return res.status(400).json({ error: err.message });
  }
  res.status(500).json({ error: 'Erreur serveur interne' });
});

// Start API Server
app.listen(PORT, () => {
  console.log(`[API] Server is running on port ${PORT}`);
  console.log(`[API] Allowed origins: ${ALL_ALLOWED_ORIGINS.join(', ')}`);

  // Réconciliation quotidienne des dons (03:00 par défaut)
  initReconciliation();
});
