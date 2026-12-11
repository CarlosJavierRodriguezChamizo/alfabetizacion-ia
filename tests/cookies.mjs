/** Consentimiento en un navegador real, con el contenedor de Google de verdad. Las visitas de prueba no llegan a Google:
 *  los envíos se interceptan. Requiere build. Uso: node tests/cookies.mjs */
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const local = 'http://localhost:4418', base = 'https://alfabetizacionenia.com';
const srv = spawn(process.execPath, ['--import', 'tsx', 'tests/servir.ts'], { cwd: new URL('../', import.meta.url), env: { ...process.env, PORT: 4418 }, stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((ok, no) => { srv.stdout.on('data', (d) => String(d).includes('Listo') && ok()); srv.on('exit', () => no(new Error('el servidor no ha arrancado'))); });
const ok = (t) => console.log(`✓ ${t}`);
let nav;
try {
  nav = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
  await mkdir('.ux', { recursive: true });
  const ctx = await nav.newContext({ viewport: { width: 390, height: 844 } }), p = await ctx.newPage(), google = [];
  await ctx.route('**/*', async (r) => {
    const u = r.request().url();
    if (u.startsWith(base)) { if (/_vercel|api\/evento/.test(u)) return r.fulfill({ status: 204 }); const x = await fetch(local + u.slice(base.length)); return r.fulfill({ status: x.status, headers: { 'content-type': x.headers.get('content-type') ?? 'text/plain' }, body: Buffer.from(await x.arrayBuffer()) }); }
    google.push(u + ' ' + (r.request().postData() ?? ''));
    return /gtm\.js|gtag\/js/.test(u) ? r.continue() : r.fulfill({ status: 204 });
  });
  const aviso = p.locator('[data-aviso-cookies]'), cookies = async () => (await ctx.cookies()).filter((c) => c.name.startsWith('_g')).map((c) => c.name);
  const envios = () => google.filter((u) => /\/collect/.test(u));
  const capa = () => p.evaluate(() => window.dataLayer.map((x) => JSON.stringify(Array.from(x.length ? x : [x]))));

  await p.goto(base + '/?plantilla=10&utm_source=prueba'); await aviso.waitFor(); await p.waitForTimeout(2500);
  assert.equal(google.length, 0); assert.deepEqual(await cookies(), []);
  assert.match((await capa())[0], /"consent","default".*"analytics_storage":"denied"/); ok('sin respuesta: aviso a la vista, todo denegado y ni una petición a Google');
  await p.screenshot({ path: '.ux/cookies-390.png' });

  await p.getByRole('button', { name: 'Rechazar' }).click(); await p.goto(base + '/precios'); await p.waitForTimeout(1500);
  assert(await aviso.isHidden()); assert.equal(google.length, 0); assert.deepEqual(await cookies(), []); ok('rechazar: no se carga nada y no se vuelve a preguntar');

  await p.goto(base + '/diagnostico?utm_source=prueba');
  await p.getByRole('button', { name: 'Cambiar cookies' }).click(); await p.getByRole('button', { name: 'Aceptar' }).click();
  for (let i = 0; i < 40 && !envios().length; i++) await p.waitForTimeout(250);
  await p.waitForTimeout(5500);
  const e = envios(); console.log('  envíos:', e.map((u) => { const q = new URL(u.split(' ')[0]).searchParams; return `${new URL(u.split(' ')[0]).hostname} ${q.get('en') ?? ''} gcs=${q.get('gcs')} gcd=${q.get('gcd')} dl=${q.get('dl')}`; }).join('\n          '));
  assert(e.length, 'no ha salido ninguna visita hacia Analytics'); assert(e.every((u) => /gcs=G101/.test(u)), 'gcs debe ser G101: publicidad no, analítica sí'); assert(e.every((u) => !/plantilla/.test(decodeURIComponent(u))), 'se escapa un parámetro propio');
  assert((await cookies()).includes('_ga')); ok(`aceptar: Analytics recibe la visita con solo la analítica permitida; cookies ${(await cookies()).join(', ')}`);
  // El contenedor trae activada la detección automática de correos: el del informe no puede salir, ni en claro ni cifrado.
  google.length = 0;
  for (let n = 1; n <= 9; n++) { await p.getByText(`Pregunta ${n} de 9`).waitFor(); await p.locator('main .opcion input').nth(1).focus(); await p.keyboard.press('Space'); await p.keyboard.press('Enter'); }
  await p.getByLabel('Tu correo').fill('curioso@prueba.test'); await p.getByRole('button', { name: 'Enviarme el informe' }).click(); await p.waitForTimeout(6500);
  const huella = createHash('sha256').update('curioso@prueba.test').digest(), todo = google.map((u) => decodeURIComponent(u)).join('\n');
  console.log('  eventos del formulario:', envios().map((u) => [...u.matchAll(/en=(\w+)/g)].map((m) => m[1])).flat().join(', '), '· em:', [...todo.matchAll(/[?&]em=([^&\s]*)/g)].map((m) => m[1]).join(' | ') || 'ninguno');
  assert(!['curioso', huella.toString('hex'), huella.toString('base64url'), huella.toString('base64')].some((x) => todo.includes(x)), 'el correo llega a Google'); ok('el correo del formulario no llega a Google');
  console.log('  otros destinos:', [...new Set(google.map((u) => new URL(u.split(' ')[0]).hostname + new URL(u.split(' ')[0]).pathname))].join(', '));

  await p.getByRole('button', { name: 'Cambiar cookies' }).click(); google.length = 0;
  await Promise.all([p.waitForNavigation(), p.getByRole('button', { name: 'Rechazar' }).click()]); await p.waitForTimeout(1500);
  assert.deepEqual(await cookies(), []); assert(!google.some((u) => /gtm\.js/.test(u))); ok('retirar el permiso: borra las cookies y deja de cargar Google');

  for (const r of ['/aula', '/certificado']) { await p.goto(base + r); assert.equal(await aviso.count(), 0); } ok('aula y certificados: sin Google');
} finally { await nav?.close(); srv.kill(); }
