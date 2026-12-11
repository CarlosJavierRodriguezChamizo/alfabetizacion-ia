#!/usr/bin/env node
/** PNG originales de Magnific (4:3) → public/ilustraciones/cartel/<nombre>-{480,760,1120}.avif y, para navegadores antiguos, -{480,1120}.webp. Uso: comprimir-ilustraciones.mjs <carpeta>. No borra los originales. */
import { mkdir, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
const origen = process.argv[2];
if (!origen) { console.error('Falta la carpeta con los PNG'); process.exit(1); }
const destino = fileURLToPath(new URL('../public/ilustraciones/cartel/', import.meta.url));
await mkdir(destino, { recursive: true });
for (const f of (await readdir(origen)).filter((f) => /^[a-z][a-z0-9-]*\.png$/.test(f))) {
  const n = f.slice(0, -4), kb = [];
  for (const w of [480, 760, 1120]) kb.push(Math.round((await sharp(join(origen, f)).resize(w, w * 3 / 4, { fit: 'cover' }).avif({ quality: 46, effort: 7 }).toFile(`${destino}${n}-${w}.avif`)).size / 1024));
  for (const w of [480, 1120]) kb.push(Math.round((await sharp(join(origen, f)).resize(w, w * 3 / 4, { fit: 'cover' }).webp({ quality: 74 }).toFile(`${destino}${n}-${w}.webp`)).size / 1024));
  console.log(`✓ ${n}: ${kb.join(', ')} KB`);
}
