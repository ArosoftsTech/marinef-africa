/**
 * make-bucket-public.mjs
 * Met à jour le bucket 'medias' de Supabase pour qu'il soit PUBLIC.
 * Utilise la clé service_role via le client officiel Supabase.
 *
 * Usage: node scripts/make-bucket-public.mjs
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Charger les variables d'environnement
dotenv.config({ path: join(__dirname, '..', '.env.local') });
dotenv.config({ path: join(__dirname, '..', '.env') });

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('❌ Erreur : VITE_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont requis dans .env.local');
  process.exit(1);
}

// Initialiser le client Supabase avec la clé service_role (Admin)
const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: {
    persistSession: false
  }
});

async function main() {
  console.log('\n🪣  Mise à jour du bucket Supabase Storage...\n');
  console.log(`📡 URL : ${SUPABASE_URL}`);

  try {
    // 1. Lister les buckets existants
    const { data: buckets, error: listError } = await supabase.storage.listBuckets();
    if (listError) {
      throw listError;
    }

    const targetBucket = buckets.find(b => b.id === 'medias');
    if (!targetBucket) {
      console.log('⚠️  Le bucket "medias" n\'existe pas. Tentative de création...');
      const { data: createData, error: createError } = await supabase.storage.createBucket('medias', {
        public: true,
        fileSizeLimit: 5242880,
        allowedMimeTypes: [
          'image/png',
          'image/jpeg',
          'image/webp',
          'image/gif',
          'image/svg+xml',
          'application/pdf'
        ]
      });
      if (createError) throw createError;
      console.log('✅ Bucket "medias" créé avec succès et configuré en PUBLIC !');
    } else {
      console.log(`🔍 Bucket "medias" trouvé. Public : ${targetBucket.public ? 'OUI' : 'NON'}`);
      
      // 2. Mettre à jour le bucket pour s'assurer qu'il est public et a les bons types
      console.log('⚙️  Configuration du bucket...');
      const { data: updateData, error: updateError } = await supabase.storage.updateBucket('medias', {
        public: true, // IMPORTANT : Rend le bucket public pour getPublicUrl
        fileSizeLimit: 5242880,
        allowedMimeTypes: [
          'image/png',
          'image/jpeg',
          'image/webp',
          'image/gif',
          'image/svg+xml',
          'application/pdf'
        ]
      });

      if (updateError) throw updateError;
      console.log('✅ Bucket "medias" mis à jour avec succès en PUBLIC (public: true) !');
    }

    // 3. Vérification finale en récupérant à nouveau le bucket
    const { data: verifyBuckets, error: verifyError } = await supabase.storage.listBuckets();
    if (!verifyError) {
      const bucket = verifyBuckets.find(b => b.id === 'medias');
      console.log('\n📊 Configuration actuelle :');
      console.log(`   - ID : ${bucket?.id}`);
      console.log(`   - Public : ${bucket?.public}`);
      console.log(`   - Taille Max : ${bucket?.file_size_limit} bytes`);
      console.log(`   - Types autorisés :`, bucket?.allowed_mime_types);
    }

  } catch (err) {
    console.error('❌ Erreur lors de l\'opération :', err.message || err);
  }
}

main().catch(console.error);
