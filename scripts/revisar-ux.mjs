#!/usr/bin/env node
/** Capturas a 320, 390 y 1280 px en .ux/ y comprobaciones de cada ruta. Uso: revisar-ux.mjs [rutas]. Requiere build.
 *  FALLO = desborde horizontal, tarea principal fuera de la primera pantalla, objetivo táctil < 44 px o error de consola. */
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
const rutas = process.argv.slice(2).length ? process.argv.slice(2) : ['/', '/diagnostico', '/curso', '/precios'];
const puerto = 4417, base = `http://localhost:${puerto}`;
const srv = spawn(process.execPath, ['--import', 'tsx', 'tests/servir.ts'], { cwd: new URL('../', import.meta.url), env: { ...process.env, PORT: puerto }, stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((ok, no) => { srv.stdout.on('data', (d) => String(d).includes('Listo') && ok()); srv.on('exit', () => no(new Error('el servidor no ha arrancado'))); });
let fallos = 0;
let nav;
try {
  // El Chromium de Playwright si está; si no, el Chrome instalado.
  nav = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
  await mkdir('.ux', { recursive: true });
  for (const r of rutas) for (const [w, h] of [[320, 640], [390, 844], [1280, 800]]) {
    const pag = await nav.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' }), mal = [];
    pag.on('console', (m) => m.type() === 'error' && mal.push(`consola: ${m.text().slice(0, 120)}`)); pag.on('pageerror', (e) => mal.push(`error: ${e.message}`));
    await pag.goto(base + r, { waitUntil: 'networkidle' });
    mal.push(...await pag.evaluate(([w, h]) => {
      const x = [], t = document.querySelector('[data-tarea-principal]');
      if (document.documentElement.scrollWidth > w) x.push(`desborda: ${document.documentElement.scrollWidth} px`);
      if (!t) x.push('falta data-tarea-principal'); else { const y = t.getBoundingClientRect().top; if (y > h) x.push(`la tarea principal empieza en ${Math.round(y)} px`); }
      const av = document.querySelector('[data-aviso-cookies]:not([hidden])')?.getBoundingClientRect();
      if (av && h > 700) for (const b of [...document.querySelectorAll('[data-tarea-principal] .boton:not([disabled])')].slice(0, 1)) { const r = b.getBoundingClientRect(); if (r.top < h && r.bottom > av.top && r.right > av.left && r.left < av.right && r.bottom < h) x.push(`el aviso de cookies tapa "${b.textContent.trim()}"`); }
      if (w < 500) for (const e of document.querySelectorAll('main button, main .boton, nav a, main label.opcion, main input:not([type=radio]):not([type=checkbox]), main select')) { const b = e.getBoundingClientRect(); if (b.height && b.left >= 0 && b.height < 43.5) x.push(`objetivo de ${Math.round(b.height)} px: "${(e.textContent || e.id).trim().slice(0, 30)}"`); }
      for (const i of document.querySelectorAll('input:not([type=hidden]), select, textarea')) if (!i.labels?.length && !i.ariaLabel) x.push(`campo sin etiqueta: ${i.name || i.id}`);
      return x;
    }, [w, h]));
    await pag.evaluate(async () => { const im = [...document.images]; im.forEach((i) => { i.loading = 'eager'; }); await Promise.all(im.map((i) => i.decode().catch(() => {}))); });
    const rotas = await pag.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src));
    if (rotas.length) { console.error(`FALLO ${r} @${w}: imágenes que no cargan: ${rotas.join(', ')}`); process.exitCode = 1; }
    await pag.screenshot({ path: `.ux/${r === '/' ? 'inicio' : r.slice(1).replace(/\//g, '-')}-${w}.png`, fullPage: true });
    console.log(`${mal.length ? 'FALLO' : 'OK   '} ${r} @${w}${mal.length ? `\n      ${mal.join('\n      ')}` : ''}`); fallos += mal.length; await pag.close();
  }
} finally { await nav?.close(); srv.kill(); }
process.exit(fallos ? 1 : 0);
