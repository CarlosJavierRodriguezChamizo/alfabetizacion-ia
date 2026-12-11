#!/usr/bin/env node
/** public/icono.svg → favicon.ico (48 px), apple-touch-icon.png (180) e iconos de 192 y 512. Solo si cambia el logotipo. */
import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
const pub = new URL('../public/', import.meta.url), svg = await readFile(new URL('icono.svg', pub));
const png = (lado, margen = 0, fondo = { r: 255, g: 255, b: 255, alpha: 0 }) => sharp(svg, { density: 600 }).resize(lado - 2 * margen, lado - 2 * margen, { fit: 'contain', background: fondo }).extend({ top: margen, bottom: margen, left: margen, right: margen, background: fondo }).flatten(fondo.alpha ? { background: fondo } : false).png({ compressionLevel: 9, palette: true }).toBuffer();
const i = await png(48), c = Buffer.alloc(22);
c.writeUInt16LE(1, 2); c.writeUInt16LE(1, 4); c[6] = 48; c[7] = 48; c.writeUInt16LE(1, 10); c.writeUInt16LE(32, 12); c.writeUInt32LE(i.length, 14); c.writeUInt32LE(22, 18);
await writeFile(new URL('favicon.ico', pub), Buffer.concat([c, i]));
const blanco = { r: 255, g: 255, b: 255, alpha: 1 };
for (const [n, l, m] of [['apple-touch-icon', 180, 22], ['icono-192', 192, 20], ['icono-512', 512, 56]]) await writeFile(new URL(`${n}.png`, pub), await png(l, m, blanco));
