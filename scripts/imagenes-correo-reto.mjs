#!/usr/bin/env node
/** Imágenes del reto, una por resultado, a partir de la ilustración de las tijeras:
 *  - public/reto/correo/resultado-0..10.jpg: la del correo, con el marcador encima. Los correos no pintan
 *    SVG ni animaciones: va como foto.
 *  - public/reto/compartir/resultado-0..10.jpg: la tarjeta de 1200×630 que enseñan LinkedIn, WhatsApp y
 *    Facebook al compartir /reto/r/<aciertos>.
 *  Uso: imagenes-correo-reto.mjs <png original de reto-tijeras>. Fuente: Verdana del sistema. */
import { mkdir, readFile } from 'node:fs/promises';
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

// Tarjeta para redes: a la izquierda el logotipo y la frase, a la derecha la ilustración.
const compartir = fileURLToPath(new URL('../public/reto/compartir/', import.meta.url));
await mkdir(compartir, { recursive: true });
const icono = (await readFile(fileURLToPath(new URL('../public/icono.svg', import.meta.url)))).toString('base64');
const OW = 1200, OH = 630, IZQ = 560;
const derecha = await sharp(origen).resize(OW - IZQ, OH, { fit: 'cover', position: 'centre' }).toBuffer();
for (let p = 0; p <= TOTAL; p++) {
  const color = p >= 9 ? '#1C7349' : p >= 6 ? '#B26B00' : '#B42318';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${OW}" height="${OH}">
  <rect width="${IZQ}" height="${OH}" fill="#FFFFFF"/>
  <image href="data:image/svg+xml;base64,${icono}" x="56" y="52" width="52" height="52"/>
  <text x="122" y="88" font-family="Verdana" font-weight="bold" font-size="25" fill="#14213A">Alfabetización en IA</text>
  <text x="56" y="232" font-family="Verdana" font-weight="bold" font-size="40" fill="#14213A">He acertado</text>
  <text x="52" y="350" font-family="Verdana" font-weight="bold" font-size="120" fill="${color}" letter-spacing="-4">${p} de ${TOTAL}</text>
  <text x="56" y="412" font-family="Verdana" font-size="30" fill="#4B5768">en el reto ¿real o falso?</text>
  <text x="56" y="452" font-family="Verdana" font-size="30" fill="#4B5768">de los engaños con IA.</text>
  <text x="56" y="560" font-family="Verdana" font-weight="bold" font-size="40" fill="#1B4F9C">¿Lo superas?</text>
</svg>`;
  const { size } = await sharp({ create: { width: OW, height: OH, channels: 3, background: '#FFFFFF' } })
    .composite([{ input: derecha, left: IZQ, top: 0 }, { input: Buffer.from(svg), left: 0, top: 0 }])
    .jpeg({ quality: 82, mozjpeg: true }).toFile(`${compartir}resultado-${p}.jpg`);
  console.log(`✓ compartir/resultado-${p}.jpg ${Math.round(size / 1024)} KB`);
}
