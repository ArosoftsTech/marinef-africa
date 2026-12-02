/**
 * Convertit les portraits PNG détourés de `public/team/*.png` en variantes
 * WebP et AVIF (400w et 800w) en préservant le canal alpha (transparence).
 *
 * Usage :
 *   cd app && npm run optimize:team
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEAM_DIR = path.resolve(__dirname, '../public/team');
const WIDTHS = [400, 800];

async function run() {
  if (!fs.existsSync(TEAM_DIR)) {
    console.log('[optimize:team] Dossier public/team absent, rien à faire.');
    return;
  }

  const files = fs
    .readdirSync(TEAM_DIR)
    .filter((file) => file.toLowerCase().endsWith('.png'));

  if (files.length === 0) {
    console.log('[optimize:team] Aucun PNG trouvé dans public/team/.');
    return;
  }

  for (const file of files) {
    const slug = file.replace(/\.png$/i, '');
    const inputPath = path.join(TEAM_DIR, file);

    for (const width of WIDTHS) {
      const pipeline = sharp(inputPath).resize({
        width,
        withoutEnlargement: true,
      });

      await pipeline
        .clone()
        .webp({ quality: 86, alphaQuality: 92 })
        .toFile(path.join(TEAM_DIR, `${slug}-${width}.webp`));

      await pipeline
        .clone()
        .avif({ quality: 68 })
        .toFile(path.join(TEAM_DIR, `${slug}-${width}.avif`));
    }

    console.log(`[optimize:team] ✓ ${file} → WebP & AVIF (400w, 800w)`);
  }
}

run().catch((err) => {
  console.error('[optimize:team] Erreur :', err);
  process.exit(1);
});
