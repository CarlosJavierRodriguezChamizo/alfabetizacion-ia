#!/usr/bin/env node
/** Sobre dist/: títulos ≤ 60 y únicos, un H1, tarea principal marcada, sin enlaces internos rotos
 *  y sin rastro del curso ni de las respuestas del test en nada que se publique. */
import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
const dist = new URL('../dist/', import.meta.url);
const todos = await readdir(dist, { recursive: true });
const vercel = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
const patrones = vercel.rewrites.map((r) => new RegExp(`^${r.source.replace(/:\w+/g, '[^/]+')}$`));
const decodificar = (s) => s.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n)).replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const errores = [], vistos = new Map();
const existe = (r) => r === '/' || ['', '.html', '/index.html'].some((e) => e ? existsSync(new URL(`.${r}${e}`, dist)) : /\.\w+$/.test(r) && existsSync(new URL(`.${r}`, dist))) || patrones.some((p) => p.test(r));
for (const f of todos.filter((x) => x.endsWith('.html'))) {
  const h = await readFile(new URL(f, dist), 'utf8');
  const t = decodificar(h.match(/<title>([^<]*)<\/title>/)?.[1] ?? '');
  if (!t) errores.push(`${f}: sin <title>`);
  if (t.length > 60) errores.push(`${f}: <title> de ${t.length} caracteres`);
  if (vistos.has(t)) errores.push(`${f}: mismo <title> que ${vistos.get(t)}`); vistos.set(t, f);
  const d = decodificar(h.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '');
  if (!d) errores.push(`${f}: sin descripción`);
  const indexable = !h.includes('content="noindex');
  if (indexable && (d.length < 110 || d.length > 160)) errores.push(`${f}: descripción de ${d.length} caracteres (110-160)`);
  if (indexable && (h.match(/<h1[\s>]/g) ?? []).length !== 1) errores.push(`${f}: debe haber un solo <h1>`);
  if (indexable && !h.includes('data-tarea-principal')) errores.push(`${f}: falta data-tarea-principal`);
  for (const [, r] of h.matchAll(/href="(\/[^"#?]*)/g)) if (!r.startsWith('/_astro') && !existe(r)) errores.push(`${f}: enlace roto a ${r}`);
}
const mapa = await readFile(new URL('sitemap.xml', dist), 'utf8');
const enMapa = new Set([...mapa.matchAll(/<url><loc>https:\/\/[^/]+(\/[^<]*)<\/loc>/g)].map((m) => m[1]));
for (const f of todos.filter((x) => x.endsWith('.html'))) {
  const h = await readFile(new URL(f, dist), 'utf8'), ruta = `/${f.replace(/\.html$/, '').replace(/^index$/, '')}`, abierta = !h.includes('content="noindex');
  if (abierta && !enMapa.has(ruta)) errores.push(`${f}: indexable y no está en el sitemap (src/data/paginas.ts)`);
  if (!abierta && enMapa.has(ruta)) errores.push(`${f}: noindex y está en el sitemap`);
  enMapa.delete(ruta);
  if (abierta) { const t = JSON.parse(h.match(/application\/ld\+json">(.*?)<\/script>/s)?.[1] ?? '{"@graph":[]}')['@graph'].map((x) => x['@type']); for (const n of ['Organization', 'WebPage', ...(ruta === '/' ? [] : ['BreadcrumbList'])]) if (!t.includes(n)) errores.push(`${f}: falta ${n} en los datos estructurados`); }
}
for (const r of enMapa) errores.push(`sitemap: ${r} no existe`);
for (const [, i] of mapa.matchAll(/<image:loc>https:\/\/[^/]+(\/[^<]*)</g)) if (!existsSync(new URL(`.${i}`, dist))) errores.push(`sitemap: imagen que no existe ${i}`);
const banco = JSON.parse(await readFile(new URL('../src/content/curso/_evaluacion.json', import.meta.url), 'utf8')).preguntas;
const secretos = [banco[0].porque, banco.at(-1).pregunta, 'Pegar un texto en una herramienta de IA es enviárselo'];
for (const f of todos.filter((x) => /\.(html|js|json|xml|txt)$/.test(x))) { const c = await readFile(new URL(f, dist), 'utf8'); if (secretos.some((s) => c.includes(s))) errores.push(`${f}: publica contenido del curso de pago`); }
if (errores.length) { errores.forEach((e) => console.error(`✗ ${e}`)); process.exit(1); }
console.log(`✓ ${vistos.size} páginas: títulos, descripciones, enlaces y curso protegido`);
