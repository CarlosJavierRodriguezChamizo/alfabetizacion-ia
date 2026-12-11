#!/usr/bin/env node
/** PNG de Magnific → public/blog/<slug>.jpg de 1600×900. Borra el PNG. */
import { readdir, unlink, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
const dir = fileURLToPath(new URL('../public/blog/', import.meta.url));
await mkdir(dir, { recursive: true });
const pngs = (await readdir(dir)).filter((f) => f.endsWith('.png'));
for (const f of pngs) {
  const r = await sharp(dir + f).resize(1600, 900, { fit: 'cover' }).flatten({ background: '#F1F5FA' }).jpeg({ quality: 78, mozjpeg: true }).toFile(dir + f.replace(/\.png$/, '.jpg'));
  await unlink(dir + f); console.log(`✓ ${f} → ${Math.round(r.size / 1024)} KB`);
}
if (!pngs.length) console.log('Sin PNG pendientes');
