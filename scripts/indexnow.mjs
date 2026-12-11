#!/usr/bin/env node
/** Avisa a IndexNow de las páginas del blog cambiadas en el último commit. La clave es pública por diseño:
 *  si no existe public/<clave>.txt, el script lo dice y no hace nada. */
import { execFileSync } from 'node:child_process';
import { readdir } from 'node:fs/promises';
const host = 'alfabetizacionenia.com';
const clave = (await readdir(new URL('../public/', import.meta.url))).find((f) => /^[a-f0-9]{32}\.txt$/.test(f))?.replace('.txt', '');
if (!clave) { console.log('Sin clave de IndexNow en public/: se omite'); process.exit(0); }
const cambiados = execFileSync('git', ['diff', '--name-only', 'HEAD~1', 'HEAD'], { encoding: 'utf8' }).split('\n');
const urlList = cambiados.flatMap((f) => { const b = f.match(/^src\/content\/blog\/([^_].*)\.mdx$/); return b ? [`https://${host}/blog/${b[1]}`, `https://${host}/blog`] : []; });
if (!urlList.length) { console.log('Nada nuevo que avisar'); process.exit(0); }
const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host, key: clave, urlList: [...new Set(urlList)] }) });
console.log(`IndexNow: HTTP ${r.status}, ${urlList.length} URL`);
if (!r.ok) process.exit(1);
