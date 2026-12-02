/**
 * apply-medias-fix.mjs
 * Exécute le script fix_medias_bucket.sql sur Supabase
 * via l'API REST Supabase avec la clé service_role en chargeant le .env.local
 *
 * Usage: node scripts/apply-medias-fix.mjs
 */

import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Charger les variables d'environnement
dotenv.config({ path: join(__dirname, '..', '.env.local') });
dotenv.config({ path: join(__dirname, '..', '.env') });

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('❌ Erreur : Les variables VITE_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont requises.');
  console.error('   Vérifiez que .env.local contient bien VITE_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY.');
  process.exit(1);
}

// Lire le fichier SQL
const sqlPath = join(__dirname, '..', 'supabase', 'fix_medias_bucket.sql');
const sql = readFileSync(sqlPath, 'utf8');

console.log('\n🔐 Marine Foundation Africa — Application du correctif Medias Bucket & RLS\n');
console.log(`📡 Projet: ${SUPABASE_URL}`);
console.log(`📄 Script: ${sqlPath}\n`);

function splitStatements(sql) {
  const statements = [];
  let current = '';
  let inDollarQuote = false;
  
  const lines = sql.split('\n');
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('--')) {
      current += line + '\n';
      continue;
    }
    const dollarMatch = line.match(/\$\$|\$[a-z]+\$/gi);
    if (dollarMatch) {
      inDollarQuote = !inDollarQuote;
    }
    current += line + '\n';
    if (!inDollarQuote && trimmed.endsWith(';')) {
      const stmt = current.trim();
      if (stmt && stmt !== ';') {
        statements.push(stmt);
      }
      current = '';
    }
  }
  if (current.trim()) {
    statements.push(current.trim());
  }
  return statements.filter(s => s.length > 0 && !s.match(/^--/));
}

async function main() {
  let pgSuccess = false;
  try {
    console.log('🔌 Tentative de connexion via /pg/query...');

    const response = await fetch(`${SUPABASE_URL}/pg/query`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
        'apikey': SERVICE_ROLE_KEY,
      },
      body: JSON.stringify({ query: sql }),
    });

    if (response.ok) {
      const result = await response.json();
      console.log('✅ Script exécuté avec succès via /pg/query !\n');
      pgSuccess = true;
    } else {
      const errText = await response.text();
      console.log(`⚠️  /pg/query a retourné : ${response.status} - ${errText.substring(0, 200)}`);
    }
  } catch (err) {
    console.log(`⚠️  Erreur via /pg/query : ${err.message}`);
  }

  if (!pgSuccess) {
    console.log('\n🔄 Tentative alternative via l\'API RPC exec_sql...');
    const statements = splitStatements(sql);
    console.log(`📝 ${statements.length} instructions SQL à exécuter\n`);

    let success = 0;
    for (let i = 0; i < statements.length; i++) {
      const stmt = statements[i];
      const preview = stmt.substring(0, 80).replace(/\n/g, ' ');
      console.log(`[${i+1}/${statements.length}] Exécution : ${preview}...`);

      try {
        const rpcResp = await fetch(`${SUPABASE_URL}/rest/v1/rpc/exec_sql`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
            'apikey': SERVICE_ROLE_KEY,
            'Prefer': 'return=minimal',
          },
          body: JSON.stringify({ sql_query: stmt }),
        });

        if (rpcResp.status === 200 || rpcResp.status === 204) {
          console.log(`   ✅ OK`);
          success++;
        } else {
          const errText = await rpcResp.text();
          console.log(`   ❌ Échec (${rpcResp.status}) : ${errText.substring(0, 200)}`);
        }
      } catch (e) {
        console.log(`   ❌ Erreur : ${e.message}`);
      }
    }

    console.log(`\n📊 Résumé RPC : ${success}/${statements.length} réussis.`);
    if (success === 0) {
      console.log('\n💡 Le endpoint RPC direct n\'est pas accessible ou ne possède pas la fonction exec_sql.');
      console.log('   Vous pouvez appliquer les changements manuellement :');
      console.log('   1. Allez sur le Dashboard Supabase :');
      console.log('      https://supabase.com/dashboard/project/eucsoooaannqhmizycqn/sql/new');
      console.log('   2. Copiez-collez le contenu de : supabase/fix_medias_bucket.sql');
      console.log('   3. Cliquez sur "Run"');
    }
  }
}

main().catch(console.error);
