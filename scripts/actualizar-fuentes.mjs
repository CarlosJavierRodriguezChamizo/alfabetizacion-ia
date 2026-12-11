#!/usr/bin/env node
/** Descarga las fuentes de scripts/fuentes/manifiesto.json a <id>.txt, con URL, fecha y SHA-256.
 *  Solo reescribe si cambia el texto. Termina con error si alguna no se pudo leer. */
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
const dir = new URL('./fuentes/', import.meta.url);
const { fuentes } = JSON.parse(await readFile(new URL('manifiesto.json', dir), 'utf8'));
const ENT = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const aTexto = (h) => h.replace(/<(script|style|noscript|svg|nav|header|footer)\b[\s\S]*?<\/\1>/gi, '').replace(/<\/(p|div|li|h\d|tr|section)>|<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '')
  .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n)).replace(/&(\w+);/g, (m, n) => ENT[n] ?? m)
  .split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n');
let fallos = 0;
for (const f of fuentes) {
  if (f.no_descargable_aun || !f.url) { console.log(`– ${f.id}: pendiente de URL`); continue; }
  try {
    const r = await fetch(f.url, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; lector-de-fuentes/1.0)', 'Accept-Language': 'es,en;q=0.8' }, signal: AbortSignal.timeout(60_000) });
    if (r.status !== 200) throw new Error(`HTTP ${r.status}`);
    const texto = aTexto(await r.text());
    if (texto.length < 800) throw new Error(`solo ${texto.length} caracteres: puede ser una página de bloqueo`);
    const sha = createHash('sha256').update(texto).digest('hex'), destino = new URL(`${f.id}.txt`, dir);
    const previo = await readFile(destino, 'utf8').catch(() => '');
    if (previo.includes(`SHA-256: ${sha}`)) { console.log(`= ${f.id}: sin cambios`); continue; }
    await writeFile(destino, `URL: ${f.url}\nFecha: ${new Date().toISOString().slice(0, 10)}\nSHA-256: ${sha}\n\n${texto}\n`); console.log(`✓ ${f.id}: ${previo ? 'ha cambiado' : 'descargada'}`);
  } catch (e) { fallos++; console.error(`✗ ${f.id}: ${e.message}`); }
}
process.exit(fallos ? 1 : 0);
