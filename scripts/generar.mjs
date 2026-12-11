#!/usr/bin/env node
/** Prepara src/generado/ (no se sube al repo): precios de Stripe, fuentes para los PDF y el
 *  curso compilado. El curso es el producto de pago: su texto y las respuestas del test solo
 *  viven en código de servidor (curso.ts); la web pública usa curso-indice.json. */
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import matter from 'gray-matter';
import { z } from 'zod';
import { evaluate } from '@mdx-js/mdx';
import remarkGfm from 'remark-gfm';
import * as runtime from 'react/jsx-runtime';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const raiz = new URL('../', import.meta.url);
const ruta = (p) => new URL(p, raiz);
const fallo = (m) => { console.error(`✗ generar: ${m}`); process.exit(1); };
await mkdir(ruta('src/generado/'), { recursive: true });

// ── Precios ────────────────────────────────────────────────────────────────
const { _nota, ...precios } = JSON.parse(await readFile(ruta('src/data/precios-referencia.json'), 'utf8'));
const clave = process.env.STRIPE_SECRET_KEY_READONLY || process.env.STRIPE_SECRET_KEY;
if (clave) {
  const { default: Stripe } = await import('stripe');
  const { data } = await new Stripe(clave).prices.list({ lookup_keys: Object.keys(precios), active: true, limit: 10 });
  for (const k of Object.keys(precios)) {
    const p = data.find((x) => x.lookup_key === k);
    if (!p?.unit_amount) fallo(`Stripe no tiene un precio activo con lookup_key "${k}"`);
    if (p.currency !== 'eur') fallo(`el precio "${k}" no está en euros`);
    precios[k] = p.unit_amount;
  }
  console.log('✓ precios leídos de Stripe');
} else console.warn('⚠ sin clave de Stripe: se enseñan los precios de referencia');
await writeFile(ruta('src/generado/precios.json'), JSON.stringify(precios, null, 2));

// ── Fuentes de los PDF ─────────────────────────────────────────────────────
/** WOFF → TTF. El lector de WOFF de fontkit falla con algunas fuentes (IBM Plex Mono). */
function aTtf(b) {
  const n = b.readUInt16BE(12), tablas = [];
  for (let i = 0; i < n; i++) {
    const o = 44 + i * 20, [off, comp, largo, suma] = [4, 8, 12, 16].map((k) => b.readUInt32BE(o + k));
    const d = b.subarray(off, off + comp);
    tablas.push({ tag: b.subarray(o, o + 4), datos: comp < largo ? inflateSync(d) : d, suma });
  }
  const e = Math.floor(Math.log2(n)), rango = 2 ** e * 16, cab = Buffer.alloc(12 + n * 16);
  b.copy(cab, 0, 4, 8); cab.writeUInt16BE(n, 4); cab.writeUInt16BE(rango, 6); cab.writeUInt16BE(e, 8); cab.writeUInt16BE(n * 16 - rango, 10);
  let off = cab.length;
  const partes = [cab];
  tablas.forEach((t, i) => {
    const o = 12 + i * 16;
    t.tag.copy(cab, o); cab.writeUInt32BE(t.suma, o + 4); cab.writeUInt32BE(off, o + 8); cab.writeUInt32BE(t.datos.length, o + 12);
    const relleno = Buffer.alloc((4 - (t.datos.length % 4)) % 4);
    partes.push(t.datos, relleno); off += t.datos.length + relleno.length;
  });
  return Buffer.concat(partes);
}
const fuentes = { titular: 'atkinson-hyperlegible-next-latin-800-normal', texto: 'atkinson-hyperlegible-next-latin-400-normal', negrita: 'atkinson-hyperlegible-next-latin-700-normal' };
let ts = '// Generado por scripts/generar.mjs\n';
for (const [n, f] of Object.entries(fuentes)) ts += `export const ${n} = '${aTtf(await readFile(ruta(`src/assets/fuentes/${f}.woff`))).toString('base64')}';\n`;
await writeFile(ruta('src/generado/fuentes.ts'), ts);

// ── Curso ──────────────────────────────────────────────────────────────────
const consts = await readFile(ruta('src/consts.ts'), 'utf8');
const ITINERARIOS = ['general', 'direccion', 'comercial', 'administracion', 'atencion'];
const Modulo = z.object({
  titulo: z.string().min(5), duracion_min: z.number().int().min(15).max(40), objetivos: z.array(z.string()).min(2).max(5),
  fuentes: z.array(z.string().url()).min(1), version: z.string(),
}).strict();
const componentes = {
  Correccion: ({ no, si }) => h('figure', { className: 'correccion my-8' },
    h('div', { className: 'correccion__no' }, h('p', { className: 'font-bold text-alerta' }, 'Así no'), h('p', { className: 'mt-1' }, h('s', { className: 'tachado' }, no))),
    h('div', { className: 'correccion__si' }, h('p', { className: 'font-bold text-visto' }, 'Así sí'), h('p', { className: 'mt-1' }, si))),
  Practica: ({ minutos, titulo, children }) => h('section', { className: 'practica ficha my-10' },
    h('p', { className: 'etiqueta' }, `Práctica · ${minutos} min`), h('h3', null, titulo), children),
  Aviso: ({ tipo = 'info', children }) => h('div', { className: `aviso aviso--${tipo} my-6` }, children),
};
const base = ruta('src/content/curso/');
const modulos = new Map();
for (const it of ITINERARIOS) {
  const dir = new URL(`${it}/`, base);
  if (!existsSync(dir)) continue;
  for (const f of (await readdir(dir)).filter((x) => x.endsWith('.mdx')).sort()) {
    const slug = f.replace(/\.mdx$/, '');
    if (!/^\d{2}-[a-z0-9-]+$/.test(slug)) fallo(`${it}/${f}: el nombre debe ser NN-slug.mdx`);
    const { data, content } = matter(await readFile(new URL(f, dir), 'utf8'));
    const r = Modulo.safeParse(data);
    if (!r.success) fallo(`${it}/${f}: ${r.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
    const { default: Contenido } = await evaluate(content, { ...runtime, remarkPlugins: [remarkGfm] });
    const html = renderToStaticMarkup(h(Contenido, { components: componentes }));
    if (/<(p|li)>\s*\||\|\s*-{3}/.test(html)) fallo(`${it}/${f}: una tabla se ha quedado como texto`);
    if (it !== 'general' && !modulos.has(slug)) fallo(`${it}/${f}: no existe en el itinerario general`);
    if (!modulos.has(slug)) modulos.set(slug, {});
    modulos.get(slug)[it] = { ...r.data, html };
  }
}
const lista = [...modulos].map(([slug, v]) => ({ slug, versiones: v }));
const indice = lista.map(({ slug, versiones: { general: g } }, i) => ({ slug, numero: String(i + 1).padStart(2, '0'), titulo: g.titulo, duracion_min: g.duracion_min, objetivos: g.objetivos }));

const bancoRuta = new URL('_evaluacion.json', base);
const banco = existsSync(bancoRuta) ? JSON.parse(await readFile(bancoRuta, 'utf8')).preguntas : [];
const vistos = new Set();
for (const p of banco) {
  if (vistos.has(p.id)) fallo(`_evaluacion.json: id repetido ${p.id}`);
  vistos.add(p.id);
  if (!modulos.has(p.modulo)) fallo(`_evaluacion.json: ${p.id} apunta a un módulo que no existe (${p.modulo})`);
  if (p.opciones?.length !== 4 || new Set(p.opciones).size !== 4 || !(p.correcta >= 0 && p.correcta < 4) || !p.porque) fallo(`_evaluacion.json: ${p.id} incompleta`);
}
if (lista.length) {
  if (banco.length < 20) fallo('el banco necesita al menos 20 preguntas para no repetir entre intentos');
  const horas = Number(consts.match(/HORAS_CURSO = ([\d.]+)/)[1]);
  const test = Number(consts.match(/minutos: (\d+)/)[1]);
  for (const it of ITINERARIOS) {
    const min = test + lista.reduce((a, m) => a + (m.versiones[it] ?? m.versiones.general).duracion_min, 0);
    if (Math.abs(min / 60 - horas) > 0.25) fallo(`itinerario ${it}: suma ${min} min y HORAS_CURSO dice ${horas} h. Aparece en certificados: corrige uno de los dos`);
  }
}
await writeFile(ruta('src/generado/curso-indice.json'), JSON.stringify(indice, null, 2));
await writeFile(ruta('src/generado/curso.ts'), `// Generado por scripts/generar.mjs. SOLO SERVIDOR: contiene el curso y las respuestas.
export interface VersionModulo { titulo: string; duracion_min: number; objetivos: string[]; fuentes: string[]; version: string; html: string }
export interface Pregunta { id: string; modulo: string; pregunta: string; opciones: string[]; correcta: number; porque: string }
export const MODULOS: { slug: string; versiones: Partial<Record<string, VersionModulo>> & { general: VersionModulo } }[] = ${JSON.stringify(lista)};
export const BANCO: Pregunta[] = ${JSON.stringify(banco)};
`);
console.log(`✓ curso: ${lista.length} módulos, ${banco.length} preguntas`);
