#!/usr/bin/env node
/** PNG de los logotipos para compartir que usa el correo del reto (los correos no pintan SVG):
 *  public/reto/compartir/iconos/<red>.png, 72×72 para verse nítidos a 24 px. Salen de los trazados
 *  oficiales de src/lib/compartir.ts. Uso: node scripts/iconos-compartir.mjs */
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { REDES } from '../src/lib/compartir.ts';
const destino = fileURLToPath(new URL('../public/reto/compartir/iconos/', import.meta.url));
await mkdir(destino, { recursive: true });
for (const r of REDES) {
  const dibujo = r.d ? `<path d="${r.d}" fill="${r.color}"/>`
    : `<g fill="none" stroke="${r.color}" stroke-width="2" stroke-linejoin="round"><rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="m3 6 9 7 9-7"/></g>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="72" height="72">${dibujo}</svg>`;
  const { size } = await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(`${destino}${r.id}.png`);
  console.log(`✓ ${r.id}.png ${size} B`);
}
