import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '..', '.env.local') });
dotenv.config({ path: join(__dirname, '..', '.env') });

const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_ANON_KEY;

console.log('Testing connection with:');
console.log('URL:', url);
console.log('Anon Key:', key);

const supabase = createClient(url, key);

async function test() {
  try {
    console.log('1. Testing bucket list with anon key...');
    const { data: buckets, error: listError } = await supabase.storage.listBuckets();
    if (listError) {
      console.log('⚠️ listBuckets error:', listError.message);
    } else {
      console.log('✅ listBuckets success:', buckets);
    }

    console.log('\n2. Trying upload using anon key...');
    const mockFileContent = 'Fake PNG Image Data ' + Date.now();
    const buffer = Buffer.from(mockFileContent, 'utf-8');
    const filePath = `test/test_${Date.now()}.png`;

    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('medias')
      .upload(filePath, buffer, {
        contentType: 'image/png',
        upsert: true
      });

    if (uploadError) {
      console.error('❌ Upload failed with anon key:', uploadError);
    } else {
      console.log('✅ Upload succeeded with anon key:', uploadData);
      
      console.log('\n3. Getting public URL...');
      const { data: { publicUrl } } = supabase.storage
        .from('medias')
        .getPublicUrl(filePath);
      console.log('🔗 Public URL:', publicUrl);

      console.log('\n4. Attempting to fetch public URL...');
      try {
        const response = await fetch(publicUrl);
        if (response.ok) {
          const content = await response.text();
          console.log(`✅ Fetch succeeded! Content: "${content}"`);
        } else {
          console.error(`❌ Fetch failed with status ${response.status}:`, await response.text());
        }
      } catch (fetchErr) {
        console.error('❌ Fetch exception:', fetchErr.message);
      }
    }
  } catch (err) {
    console.error('❌ Unexpected error during tests:', err);
  }
}

test();
