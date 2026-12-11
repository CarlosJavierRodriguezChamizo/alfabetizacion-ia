#!/usr/bin/env node
/** Comprueba cada artículo del blog contra scripts/PROMPT_REDACTOR.md. Falla con la lista completa. */
import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import matter from 'gray-matter';

const dir = new URL('../src/content/blog/', import.meta.url);
const calendario = JSON.parse(await readFile(new URL('./calendario.json', import.meta.url), 'utf8'));
const silos = Object.values(calendario.config.silos);
const PROHIBIDAS = /\b(potencia(r|mos|ndo)?|desbloque\w+|revolucion\w+|disruptiv\w+|sinergias?|sum[eé]rg\w+|game changer|en el mundo actual|es importante destacar|en conclusión|certificación oficial)\b/i;
const plano = (s) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*_`]/g, '').replace(/\s+/g, ' ').trim();
const errores = [], avisos = [];
const archivos = existsSync(dir) ? (await readdir(dir)).filter((f) => f.endsWith('.mdx') && !f.startsWith('_')) : [];
for (const f of archivos) {
  const mal = (m) => errores.push(`${f}: ${m}`);
  const { data: d, content } = matter(await readFile(new URL(f, dir), 'utf8'));
  for (const k of ['title', 'seoTitle', 'description', 'pubDate', 'silo', 'keyword', 'cta', 'fuentes', 'revisadoPor', 'faq']) if (!d[k]) mal(`falta ${k}`);
  if (d.seoTitle?.length > 60) mal(`seoTitle de ${d.seoTitle.length} caracteres (máx. 60)`);
  if (d.description && (d.description.length < 130 || d.description.length > 160)) mal(`description de ${d.description.length} caracteres (130-160)`);
  if (d.silo && !silos.includes(d.silo)) mal(`silo desconocido: ${d.silo}`);
  if (d.heroImage && !existsSync(new URL(`../public${d.heroImage}`, import.meta.url))) mal(`no existe la portada ${d.heroImage}`);
  if ((content.match(/<Correccion\b/g) ?? []).length !== 1) mal('debe llevar una <Correccion>');
  const ctas = [...content.matchAll(/<CTA\s+tipo="(\w+)"/g)];
  if (ctas.length !== 1 || ctas[0][1] !== d.cta) mal(`debe llevar una <CTA tipo="${d.cta}">`);
  if (!/^## Referencias/m.test(content)) mal('falta la sección "Referencias"');
  const faqTexto = content.match(/^## Preguntas frecuentes\s*$([\s\S]*?)(?=^## |(?![\s\S]))/m)?.[1];
  if (!faqTexto) mal('falta la sección "Preguntas frecuentes"');
  else for (const { q, a } of d.faq ?? []) if (!plano(faqTexto).includes(plano(q)) || !plano(faqTexto).includes(plano(a))) mal(`la FAQ "${q}" no coincide con el cuerpo`);
  for (const u of d.fuentes ?? []) if (!content.includes(u)) mal(`la fuente ${u} no está enlazada en el cuerpo`);
  if (/\[[A-ZÁÉÍÓÚ ]{4,}\](?!\()|\bTODO\b|\bXXX\b/.test(content)) mal('quedan marcadores sin rellenar');
  const p = plano(content).match(PROHIBIDAS); if (p) avisos.push(`${f}: expresión a revisar "${p[0]}"`);
}
avisos.forEach((a) => console.warn(`⚠ ${a}`));
if (errores.length) { errores.forEach((e) => console.error(`✗ ${e}`)); process.exit(1); }
console.log(`✓ frontmatter: ${archivos.length} artículos`);
if (/nif: ''|domicilio: ''/.test(await readFile(new URL('../src/consts.ts', import.meta.url), 'utf8'))) console.warn('⚠ faltan el NIF o el domicilio del titular en src/consts.ts: hacen falta antes de cobrar en real');
