#!/usr/bin/env node
/** vercel.json válido, sin claves desconocidas y con destinos que existen. Un error aquí solo se vería al desplegar. */
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
const errores = [];
let v; try { v = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8')); } catch (e) { console.error(`✗ vercel.json no es JSON válido: ${e.message}`); process.exit(1); }
const OK = ['$schema', 'framework', 'cleanUrls', 'trailingSlash', 'rewrites', 'redirects', 'headers', 'functions', 'crons', 'regions', 'buildCommand', 'installCommand', 'outputDirectory'];
for (const k of Object.keys(v)) if (!OK.includes(k)) errores.push(`clave desconocida: ${k}`);
for (const k of ['rewrites', 'redirects', 'headers']) for (const r of v[k] ?? []) { if (!r.source?.startsWith('/')) errores.push(`${k}: source debe empezar por "/"`); if (k !== 'headers' && !r.destination) errores.push(`${k}: ${r.source} sin destination`); }
for (const { destination: d } of v.rewrites ?? []) if (d?.startsWith('/') && !['.astro', '/index.astro'].some((e) => existsSync(new URL(`../src/pages${d}${e}`, import.meta.url)))) errores.push(`rewrite a una página que no existe: ${d}`);
if (errores.length) { errores.forEach((e) => console.error(`✗ vercel.json: ${e}`)); process.exit(1); }
console.log('✓ vercel.json');
