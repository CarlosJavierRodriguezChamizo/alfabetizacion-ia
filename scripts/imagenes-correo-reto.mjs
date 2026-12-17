#!/usr/bin/env node
/** Imágenes del correo del reto: la ilustración de las tijeras con el marcador encima, una por resultado
 *  (public/reto/correo/resultado-0..10.jpg). Los correos no pintan SVG ni animaciones: va como foto.
 *  Uso: imagenes-correo-reto.mjs <png original de reto-tijeras>. Fuente: Verdana del sistema. */
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
const origen = process.argv[2];
if (!origen) { console.error('Falta el PNG de reto-tijeras'); process.exit(1); }
const destino = fileURLToPath(new URL('../public/reto/correo/', import.meta.url));
await mkdir(destino, { recursive: true });
const W = 1120, H = 700, TOTAL = 10;
const fondo = await sharp(origen).resize(W, H, { fit: 'cover', position: 'top' }).toBuffer();
const r = 92, L = 2 * Math.PI * r;
for (let p = 0; p <= TOTAL; p++) {
  const color = p >= 9 ? '#1C7349' : p >= 6 ? '#B26B00' : '#B42318';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <filter id="s" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="10" flood-color="#14213A" flood-opacity="0.22"/></filter>
  <rect x="40" y="${H - 360}" width="300" height="320" rx="10" fill="#FFFFFF" filter="url(#s)"/>
  <circle cx="190" cy="${H - 215}" r="${r}" fill="none" stroke="#C5D0DD" stroke-width="20"/>
  <circle cx="190" cy="${H - 215}" r="${r}" fill="none" stroke="${color}" stroke-width="20" stroke-dasharray="${(L * p) / TOTAL} ${L}" transform="rotate(-90 190 ${H - 215})"/>
  <text x="190" y="${H - 205}" text-anchor="middle" font-family="Verdana" font-weight="bold" font-size="76" fill="#14213A">${p}</text>
  <text x="190" y="${H - 165}" text-anchor="middle" font-family="Verdana" font-weight="bold" font-size="24" fill="#4B5768">de ${TOTAL}</text>
  <text x="190" y="${H - 70}" text-anchor="middle" font-family="Verdana" font-weight="bold" font-size="28" fill="#14213A">aciertos</text>
</svg>`;
  const { size } = await sharp(fondo).composite([{ input: Buffer.from(svg) }]).jpeg({ quality: 80, mozjpeg: true }).toFile(`${destino}resultado-${p}.jpg`);
  console.log(`✓ resultado-${p}.jpg ${Math.round(size / 1024)} KB`);
}
