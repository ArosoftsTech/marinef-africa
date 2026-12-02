import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '..', '.env.local') });
dotenv.config({ path: join(__dirname, '..', '.env') });

const url = process.env.VITE_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

const supabase = createClient(url, key);

async function main() {
  const folders = ['members', 'leaders', 'blog', 'projects', 'test'];
  for (const folder of folders) {
    const { data, error } = await supabase.storage.from('medias').list(folder);
    if (error) {
      console.error(`Error listing ${folder}:`, error.message);
    } else if (data && data.length > 0) {
      console.log(`\nFolder: ${folder}`);
      for (const file of data) {
        if (file.name === '.gitkeep') continue;
        console.log(` - ${file.name} (Size: ${file.metadata?.size || 'Unknown'})`);
        
        // Fetch first file to test
        if (file.metadata?.size > 0) {
          const publicUrl = supabase.storage.from('medias').getPublicUrl(`${folder}/${file.name}`).data.publicUrl;
          try {
            const resp = await fetch(publicUrl, { method: 'HEAD' });
            console.log(`   -> HEAD status: ${resp.status} ${resp.statusText}, Content-Length: ${resp.headers.get('content-length')}, Content-Type: ${resp.headers.get('content-type')}`);
          } catch (e) {
            console.log(`   -> Fetch failed: ${e.message}`);
          }
        }
      }
    }
  }
}

main();
