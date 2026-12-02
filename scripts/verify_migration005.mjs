/**
 * verify_migration005.mjs
 * Vérifie que la migration 005 (fix récursion RLS sur public.members) est appliquée.
 *
 * Reproduit EXACTEMENT la requête du frontend qui renvoyait 500 / 42P17 :
 *   GET {SUPABASE_URL}/rest/v1/members?select=*&or=(auth_user_id.eq.X,email.eq.Y)
 *   avec l'ANON KEY en apikey + le JWT de l'utilisateur en Bearer.
 *
 * Usage : node scripts/verify_migration005.mjs
 */
import { readFileSync } from 'fs';

const env = Object.fromEntries(
  readFileSync('api/.env', 'utf8')
    .split(/\r?\n/)
    .filter((l) => l.trim() && !l.trim().startsWith('#'))
    .map((l) => {
      const i = l.indexOf('=');
      return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^"|"$/g, '')];
    })
);

const URL = env.SUPABASE_URL;
const SERVICE_KEY = env.SUPABASE_SERVICE_ROLE_KEY;
const ANON_KEY = env.SUPABASE_ANON_KEY;
const API = 'http://127.0.0.1:5000';

const EMAIL = 'verify.mig005.tmp@gmail.com';
const PASSWORD = 'VerifyMig005!';
const PASS = '✅';
const FAIL = '❌';

const jh = (key) => ({ apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' });

async function main() {
  console.log('=== Vérification migration 005 — fix récursion RLS members ===\n');

  // 1. Créer un admin temporaire (service role → app_metadata.role=admin)
  console.log('[1] Création admin temporaire...');
  const create = await fetch(`${URL}/auth/v1/admin/users`, {
    method: 'POST',
    headers: jh(SERVICE_KEY),
    body: JSON.stringify({
      email: EMAIL,
      password: PASSWORD,
      email_confirm: true,
      app_metadata: { role: 'admin' },
      user_metadata: { full_name: 'Verify Mig005' },
    }),
  });
  if (!create.ok) {
    const t = await create.text();
    console.log(`${FAIL} Création impossible: ${create.status} ${t.slice(0, 200)}`);
    process.exit(1);
  }
  const { id: userId } = await create.json();
  console.log(`${PASS} Admin temporaire créé (${userId})`);

  try {
    // 2. Login via l'API du projet (comme le fait le frontend)
    console.log('\n[2] Login via /api/auth/login...');
    const login = await fetch(`${API}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
    });
    const loginBody = await login.json();
    const token = loginBody?.session?.access_token;
    if (!token) {
      console.log(`${FAIL} Login refusé: HTTP ${login.status} ${JSON.stringify(loginBody).slice(0, 200)}`);
      return;
    }
    console.log(`${PASS} Token JWT obtenu (${token.length} chars)`);

    // 3. LA requête qui 500ait avant la migration (même forme que AuthContext.tsx)
    console.log('\n[3] Requête REST members (celle qui renvoyait 42P17)...');
    const q = `${URL}/rest/v1/members?select=id,first_name,last_name,email,role,status&or=(auth_user_id.eq.${userId},email.eq.${encodeURIComponent(EMAIL)})`;
    const resp = await fetch(q, {
      headers: { apikey: ANON_KEY, Authorization: `Bearer ${token}` },
    });
    const body = await resp.text();
    if (resp.ok) {
      console.log(`${PASS} HTTP 200 — membres lus sans erreur RLS. ${body.slice(0, 200)}`);
    } else {
      console.log(`${FAIL} HTTP ${resp.status} — ${body.slice(0, 300)}`);
      console.log(`   → Si erreur 42P17, la migration n'a PAS été appliquée ou a échoué.`);
    }

    // 4. Vérification du rôle via l'API
    console.log('\n[4] /api/auth/me (source de vérité serveur)...');
    const me = await fetch(`${API}/api/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const meBody = await me.json();
    console.log(`${meBody?.isAdmin ? PASS : FAIL} role=${meBody?.role ?? '?'} | isAdmin=${meBody?.isAdmin ?? '?'} (HTTP ${me.status})`);
  } finally {
    // 5. Nettoyage systématique
    console.log('\n[5] Suppression de l\'admin temporaire...');
    const del = await fetch(`${URL}/auth/v1/admin/users/${userId}`, {
      method: 'DELETE',
      headers: jh(SERVICE_KEY),
    });
    console.log(`${del.ok ? PASS : FAIL} Nettoyage ${del.status}`);
  }
}

main().catch((e) => {
  console.error('Erreur inattendue:', e.message);
  process.exit(1);
});
