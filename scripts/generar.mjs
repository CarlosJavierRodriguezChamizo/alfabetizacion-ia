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
// ── Vídeos y prácticas guiadas ─────────────────────────────────────────────
const leerJson = async (u) => JSON.parse(await readFile(u, 'utf8'));
const aHtml = async (md) => renderToStaticMarkup(h((await evaluate(md, { ...runtime, remarkPlugins: [remarkGfm] })).default));
const id = z.string().regex(/^[a-z0-9-]+$/), texto = z.string().min(3);
const Practicas = z.array(z.object({
  id, titulo: texto, minutos: z.number().int().min(2).max(15), intro: texto, material: texto.optional(), solucion: texto,
  pasos: z.array(z.discriminatedUnion('tipo', [
    z.object({ tipo: z.literal('peticion'), id, pregunta: texto, ayuda: texto.optional(), partes: z.array(z.object({ id, titulo: texto, ayuda: texto, ejemplo: texto }).strict()).min(2) }).strict(),
    z.object({ tipo: z.literal('texto'), id, pregunta: texto, ayuda: texto.optional() }).strict(),
    z.object({ tipo: z.literal('casillas'), id, pregunta: texto, ayuda: texto.optional(), opciones: z.array(z.string().min(2)).min(2) }).strict(),
    z.object({ tipo: z.literal('eleccion'), id, pregunta: texto, ayuda: texto.optional(), opciones: z.array(z.string().min(2)).min(2), correcta: z.number().int().min(0).optional(), porque: texto.optional() }).strict(),
  ])).min(2),
}).strict()).min(1);
const videosRuta = new URL('_videos.json', base);
const guionVideos = existsSync(videosRuta) ? await leerJson(videosRuta) : {};
for (const [slug, versiones] of modulos) {
  const pr = new URL(`_practicas/${slug}.json`, base), practicas = existsSync(pr) ? await leerJson(pr) : null;
  for (const it of ITINERARIOS) {
    const v = guionVideos[slug], videos = [];
    for (const x of v ? [...v.comunes, ...(v.puesto ? [v.puesto[it]] : [])] : []) {
      // La duración sale del archivo grabado: la escribe scripts/videos/grabar.mjs en el .vtt
      const vtt = await readFile(new URL(`_videos/${x.archivo}.vtt`, base), 'utf8').catch(() => fallo(`${slug}: falta _videos/${x.archivo}.vtt`));
      const segundos = Number(vtt.match(/^NOTE segundos ([\d.]+)$/m)?.[1]);
      if (!segundos) fallo(`${x.archivo}.vtt no dice cuánto dura`);
      videos.push({ ...x, segundos: Math.round(segundos), vtt });
    }
    const suyas = practicas && (practicas[it] ?? practicas.general);
    if (!suyas && !videos.length) continue;
    const m = (versiones[it] ??= { ...versiones.general });
    if (suyas) {
      const r = Practicas.safeParse(suyas);
      if (!r.success) fallo(`_practicas/${slug}.json (${it}): ${r.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
      for (const p of r.data) for (const s of p.pasos) if (s.correcta !== undefined && (!s.opciones[s.correcta] || !s.porque)) fallo(`${slug} ${p.id} ${s.id}: falta la respuesta correcta o su porqué`);
      if (m.html.includes('class="practica')) fallo(`${slug} (${it}): las prácticas están repetidas en el texto y en _practicas`);
      m.practicas = await Promise.all(r.data.map(async (p) => ({ ...p, solucion: await aHtml(p.solucion) })));
    }
    if (videos.length) m.videos = videos;
    if (suyas && videos.length) {
      m.minutos = { videos: Math.round(videos.reduce((a, x) => a + x.segundos, 0) / 60), lectura: Math.max(1, Math.round(m.html.replace(/<[^>]+>/g, ' ').split(/\s+/).length / 180)), practicas: m.practicas.reduce((a, p) => a + p.minutos, 0) };
      const real = m.minutos.videos + m.minutos.lectura + m.minutos.practicas;
      if (Math.abs(real - m.duracion_min) > 2) fallo(`${slug} (${it}): dice ${m.duracion_min} min y suma ${real} (${JSON.stringify(m.minutos)})`);
    }
  }
}
const lista = [...modulos].map(([slug, v]) => ({ slug, versiones: v }));

// ── Cursos de herramientas ─────────────────────────────────────────────────
// src/content/cursos/<id>/: curso.json, NN-slug.mdx, _practicas/NN-slug.json, _videos.json y _videos/*.vtt.
// En todos los planes, iguales para todos los puestos y fuera del certificado (dan una constancia propia).
// El slug de cada módulo lleva delante el id del curso para no chocar con los del curso principal.
const Curso = z.object({ titulo: z.string().min(5), herramienta: z.enum(['ChatGPT', 'Claude', 'Copilot', 'Ciberseguridad']), nivel: z.enum(['inicial', 'intermedio', 'avanzado']), orden: z.number().int(), descripcion: z.string().min(20), publicado: z.boolean() }).strict();
// Un curso con «publicado: false» se ve en local (para grabar y probar) pero no en producción
const PRODUCCION = process.env.VERCEL_ENV === 'production';
const Videos = z.record(z.array(z.object({ archivo: id, titulo: texto }).strict()).min(1));
const baseCursos = ruta('src/content/cursos/'), cursos = [];
for (const cid of existsSync(baseCursos) ? (await readdir(baseCursos, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => d.name).sort() : []) {
  if (!/^[a-z]+-(inicial|intermedio|avanzado)$/.test(cid)) fallo(`cursos/${cid}: el nombre debe ser herramienta-nivel`);
  const dir = new URL(`${cid}/`, baseCursos), cfg = Curso.safeParse(await leerJson(new URL('curso.json', dir)).catch(() => fallo(`cursos/${cid}: falta curso.json`)));
  if (!cfg.success) fallo(`cursos/${cid}/curso.json: ${cfg.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
  const vr = new URL('_videos.json', dir), vs = existsSync(vr) ? Videos.safeParse(await leerJson(vr)) : { success: true, data: {} };
  if (!vs.success) fallo(`cursos/${cid}/_videos.json: ${vs.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
  const mods = [];
  for (const f of (await readdir(dir)).filter((x) => x.endsWith('.mdx')).sort()) {
    const corto = f.replace(/\.mdx$/, ''), donde = `cursos/${cid}/${f}`;
    if (!/^\d{2}-[a-z0-9-]+$/.test(corto)) fallo(`${donde}: el nombre debe ser NN-slug.mdx`);
    const { data, content } = matter(await readFile(new URL(f, dir), 'utf8'));
    const r = Modulo.safeParse(data);
    if (!r.success) fallo(`${donde}: ${r.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
    const { default: Contenido } = await evaluate(content, { ...runtime, remarkPlugins: [remarkGfm] });
    const m = { slug: `${cid}-${corto}`, ...r.data, html: renderToStaticMarkup(h(Contenido, { components: componentes })) };
    if (m.html.includes('class="practica')) fallo(`${donde}: las prácticas van en _practicas, no en el texto`);
    const pr = new URL(`_practicas/${corto}.json`, dir);
    if (existsSync(pr)) {
      const rp = Practicas.safeParse(await leerJson(pr));
      if (!rp.success) fallo(`cursos/${cid}/_practicas/${corto}.json: ${rp.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
      for (const p of rp.data) for (const s of p.pasos) if (s.correcta !== undefined && (!s.opciones[s.correcta] || !s.porque)) fallo(`${donde} ${p.id} ${s.id}: falta la respuesta correcta o su porqué`);
      m.practicas = await Promise.all(rp.data.map(async (p) => ({ ...p, solucion: await aHtml(p.solucion) })));
    }
    if (vs.data[corto]) m.videos = await Promise.all(vs.data[corto].map(async (x) => {
      const vtt = await readFile(new URL(`_videos/${x.archivo}.vtt`, dir), 'utf8').catch(() => fallo(`${donde}: falta _videos/${x.archivo}.vtt`));
      const segundos = Number(vtt.match(/^NOTE segundos ([\d.]+)$/m)?.[1]);
      if (!segundos) fallo(`${x.archivo}.vtt no dice cuánto dura`);
      return { ...x, segundos: Math.round(segundos), vtt };
    }));
    if (m.practicas && m.videos) {
      m.minutos = { videos: Math.round(m.videos.reduce((a, x) => a + x.segundos, 0) / 60), lectura: Math.max(1, Math.round(m.html.replace(/<[^>]+>/g, ' ').split(/\s+/).length / 180)), practicas: m.practicas.reduce((a, p) => a + p.minutos, 0) };
      const real = m.minutos.videos + m.minutos.lectura + m.minutos.practicas;
      if (Math.abs(real - m.duracion_min) > 2) fallo(`${donde}: dice ${m.duracion_min} min y suma ${real} (${JSON.stringify(m.minutos)})`);
    }
    mods.push(m);
  }
  if (mods.length && (cfg.data.publicado || !PRODUCCION)) cursos.push({ id: cid, ...cfg.data, modulos: mods });
}
cursos.sort((a, b) => a.orden - b.orden || a.id.localeCompare(b.id));
const indiceCursos = cursos.map(({ modulos: ms, publicado: _, ...c }) => ({ ...c, duracion_min: ms.reduce((a, m) => a + m.duracion_min, 0), modulos: ms.map((m, i) => ({ slug: m.slug, numero: String(i + 1).padStart(2, '0'), titulo: m.titulo, duracion_min: m.duracion_min, objetivos: m.objetivos })) }));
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
const bibliotecaRuta = new URL('_biblioteca.json', base);
const Peticion = z.object({ id, puesto: z.enum(ITINERARIOS), sector: texto, titulo: texto, peticion: z.string().min(40), ejemplo: z.record(z.string()), comprueba: texto, probada: z.string().date() }).strict();
const biblioteca = existsSync(bibliotecaRuta) ? (await leerJson(bibliotecaRuta)).peticiones : [];
for (const p of biblioteca) {
  const r = Peticion.safeParse(p);
  if (!r.success) fallo(`_biblioteca.json ${p.id}: ${r.error.issues.map((i) => `${i.path.join('.')} ${i.message}`).join('; ')}`);
  const huecos = new Set([...p.peticion.matchAll(/\[([^\]]+)\]/g)].map((x) => x[1]));
  if (huecos.size !== Object.keys(p.ejemplo).length || [...huecos].some((x) => !p.ejemplo[x])) fallo(`_biblioteca.json ${p.id}: los huecos y los ejemplos no coinciden`);
}
if (new Set(biblioteca.map((p) => p.id)).size !== biblioteca.length) fallo('_biblioteca.json: id repetido');
await writeFile(ruta('src/generado/curso-indice.json'), JSON.stringify(indice, null, 2));
await writeFile(ruta('src/generado/cursos-indice.json'), JSON.stringify(indiceCursos, null, 2));
await writeFile(ruta('src/generado/curso.ts'), `// Generado por scripts/generar.mjs. SOLO SERVIDOR: contiene el curso y las respuestas.
export interface VersionModulo { titulo: string; duracion_min: number; objetivos: string[]; fuentes: string[]; version: string; html: string; practicas?: Practica[]; videos?: { archivo: string; titulo: string; segundos: number; vtt: string }[]; minutos?: { videos: number; lectura: number; practicas: number } }
export interface Paso { tipo: 'peticion' | 'texto' | 'casillas' | 'eleccion'; id: string; pregunta: string; ayuda?: string; partes?: { id: string; titulo: string; ayuda: string; ejemplo: string }[]; opciones?: string[]; correcta?: number; porque?: string }
export interface Practica { id: string; titulo: string; minutos: number; intro: string; material?: string; pasos: Paso[]; solucion: string }
export interface Peticion { id: string; puesto: string; sector: string; titulo: string; peticion: string; ejemplo: Record<string, string>; comprueba: string; probada: string }
export interface Pregunta { id: string; modulo: string; pregunta: string; opciones: string[]; correcta: number; porque: string }
export const MODULOS: { slug: string; versiones: Partial<Record<string, VersionModulo>> & { general: VersionModulo } }[] = ${JSON.stringify(lista)};
export interface ModuloCurso extends VersionModulo { slug: string }
export interface CursoHerramienta { id: string; titulo: string; herramienta: string; nivel: string; orden: number; descripcion: string; publicado: boolean; modulos: ModuloCurso[] }
/** Cursos de herramientas: en todos los planes, no cuentan para el certificado. */
export const CURSOS: CursoHerramienta[] = ${JSON.stringify(cursos)};
export const BANCO: Pregunta[] = ${JSON.stringify(banco)};
export const BIBLIOTECA: Peticion[] = ${JSON.stringify(biblioteca)};
`);
console.log(`✓ curso: ${lista.length} módulos, ${cursos.length} cursos de herramientas, ${banco.length} preguntas, ${biblioteca.length} peticiones`);
