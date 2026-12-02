import sharp from 'sharp';
import { readdirSync } from 'fs';
import { join, parse } from 'path';

const SOURCE = 'public/images/mega-menu';
const SIZES = [380, 760];
const QUALITY = 82;

const files = readdirSync(SOURCE).filter(f => f.endsWith('.jpg'));

for (const file of files) {
  const inputPath = join(SOURCE, file);
  const { name } = parse(file);

  const inputMeta = await sharp(inputPath).metadata();
  const inSize = inputMeta.size;

  for (const width of SIZES) {
    const suffix = width === 380 ? '' : '@2x';
    const outputPath = join(SOURCE, `${name}${suffix}.webp`);

    await sharp(inputPath)
      .resize(width, undefined, { fit: 'cover', position: 'centre' })
      .webp({ quality: QUALITY, effort: 6 })
      .toFile(outputPath);

    const outMeta = await sharp(outputPath).metadata();
    const outSize = outMeta.size;
    const pct = outSize && inSize ? ((1 - outSize / inSize) * 100).toFixed(1) : '?';
    console.log(`✓ ${name}${suffix}.webp  (${width}w)  ${Math.round((outSize || 0) / 1024)} Ko  (-${pct}%)`);
  }
}

console.log('\n✅ Conversion terminée.');
