/** Recorrido de un cliente y de un alumno en un navegador real, contra el simulador.
 *  Requiere: PUBLIC_SUPABASE_URL=http://localhost:4417 PUBLIC_SUPABASE_ANON_KEY=local npm run build */
import { spawn } from 'node:child_process';
import { mkdir, readFile, stat } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const base = 'http://localhost:4417';
const banco = JSON.parse(await readFile(new URL('../src/content/curso/_evaluacion.json', import.meta.url), 'utf8')).preguntas;
const srv = spawn(process.execPath, ['--import', 'tsx', 'tests/servir.ts'], { cwd: new URL('../', import.meta.url), env: { ...process.env, PORT: 4417 }, stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((ok, no) => { srv.stdout.on('data', (d) => String(d).includes('Listo') && ok()); srv.on('exit', () => no(new Error('el servidor no ha arrancado'))); });
let nav; const errores = [];
const ok = (t) => console.log(`✓ ${t}`);
const foto = async (p, n) => { await p.evaluate(async () => { const im = [...document.images]; im.forEach((i) => { i.loading = 'eager'; }); await Promise.all(im.map((i) => i.decode().catch(() => {}))); }); await p.screenshot({ path: `.ux/${n}.png`, fullPage: true }); };
const enlaceDe = async (correo) => { const t = await (await fetch(`${base}/_correos`)).text(); return t.split(`Para: ${correo}`).pop().match(/http:\/\/localhost:4417\/aula\/entrar#\S+/)[0]; };
const nueva = async (ancho) => { const c = await nav.newContext({ viewport: { width: ancho, height: ancho < 500 ? 844 : 800 }, reducedMotion: 'reduce' }), p = await c.newPage(); p.setDefaultTimeout(8000);
  p.on('pageerror', (e) => errores.push(e.message)); p.on('console', (m) => m.type() === 'error' && errores.push(`${p.url()} ${m.text()}`)); return p; };
const entrar = async (p, correo) => { await p.goto(await enlaceDe(correo)); await p.getByRole('button', { name: 'Entrar en el aula' }).click(); await p.waitForURL(`${base}/aula`); };
const bajar = async (p, nombre) => { const [d] = await Promise.all([p.waitForEvent('download'), p.getByRole('button', { name: nombre }).click()]); const r = await d.path(); assert((await readFile(r)).subarray(0, 4).equals(Buffer.from('%PDF'))); return (await stat(r)).size; };
try {
  nav = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
  await mkdir('.ux', { recursive: true });

  // Visitante: solo teclado, desde la portada hasta el pago
  const v = await nueva(390);
  await v.route('https://checkout.stripe.com/**', (r) => r.fulfill({ body: 'pasarela' }));
  await v.goto(base);
  await v.locator('main input[type=radio]').first().focus(); await v.keyboard.press('Space'); await v.keyboard.press('Enter');
  await v.waitForURL(/diagnostico/);
  for (let n = 2; n <= 9; n++) { await v.getByText(`Pregunta ${n} de 9`).waitFor(); await v.locator('.opcion input').nth(1).focus(); await v.keyboard.press('Space'); await v.keyboard.press('Enter'); }
  await v.getByText('Resultado', { exact: true }).waitFor(); await foto(v, 'r-resultado-390');
  await v.getByLabel('Tu correo').fill('curioso@prueba.test'); await v.getByRole('button', { name: 'Enviarme el informe' }).click(); await v.getByText('Enviado.').waitFor();
  await v.getByRole('button', { name: /^Comprar el/ }).click(); await v.waitForURL(/checkout\.stripe\.com/);
  ok('diagnóstico con teclado, informe por correo y salida a Stripe');

  // Gerente: entra, invita y rellena los datos del dossier
  const g = await nueva(1280); await entrar(g, 'gerencia@taller.test'); await foto(g, 'r-aula-1280');
  await g.getByRole('link', { name: 'Gestionar mi empresa' }).click();
  await g.getByLabel('Correos').fill('ana@taller.test, luis@taller.test'); await g.getByLabel('Itinerario de estas personas').selectOption('administracion');
  await g.getByRole('button', { name: 'Enviar 2 invitaciones' }).click(); await g.getByText('Invitación enviada').nth(1).waitFor();
  await g.getByLabel('A qué os dedicáis').fill('Taller mecánico'); await g.getByLabel('Quién responde del uso de la IA').fill('Marta Gil, gerente');
  await g.getByLabel('Herramienta de IA 1').fill('Copilot'); await g.getByLabel('Para qué la usáis').fill('Redactar correos');
  await g.getByRole('button', { name: 'Guardar los datos' }).click(); await g.getByText('Guardado.').waitFor(); await foto(g, 'r-empresa-1280');
  ok('compra → acceso de la gerencia → invitaciones');

  // Las prácticas de un módulo: vídeo con imagen, borrador que sobrevive a recargar, y solución al enviar
  const practicar = async (p, n) => {
    const seg = await p.locator('video').evaluate(async (v) => { v.muted = true; await v.play(); await new Promise((r) => v.addEventListener('timeupdate', () => v.currentTime > 0.3 && r())); v.pause(); return [v.duration, v.videoWidth, v.textTracks[0].cues?.length ?? 0]; });
    assert(seg[0] > 40 && seg[1] >= 1280 && seg[2] > 5, `vídeo: ${seg}`);
    const pr = p.locator('section.ficha');
    const hueco = pr.locator('textarea').first();
    await hueco.fill('Trabajo en un taller de coches'); await p.getByText('Guardado.').waitFor(); await p.reload(); await hueco.waitFor();
    assert.equal(await hueco.inputValue(), 'Trabajo en un taller de coches');
    for (const s of await pr.all()) {
      for (const t of await s.locator('textarea').all()) if (!await t.inputValue()) await t.fill('Una respuesta de prueba, sin datos de nadie');
      for (const f of await s.locator('fieldset').all()) await f.locator('input').first().check();
      await s.getByRole('button', { name: 'Enviar y ver la solución' }).click(); await s.getByText('Solución comentada').waitFor();
    }
  };

  // Alumna en el móvil: ocho módulos, suspenso, aprobado y certificado
  const a = await nueva(390); await entrar(a, 'ana@taller.test'); await foto(a, 'r-aula-390');
  await a.getByRole('link', { name: 'Empezar por el módulo 1' }).or(a.getByRole('link', { name: 'Empezar por el módulo 01' })).click();
  for (let n = 1; n <= 8; n++) {
    await a.getByText(new RegExp(`Módulo 0?${n} de 8`)).waitFor(); const boton = a.getByRole('button', { name: /marcar como hecho|Terminar el módulo/ }); await a.locator('article h1').waitFor();
    await a.getByRole('heading', { name: 'Practica', exact: true }).waitFor(); await practicar(a, n);
    await boton.waitFor();
    const ancho = await a.evaluate(() => document.documentElement.scrollWidth); assert(ancho <= 390, `el módulo ${n} desborda: ${ancho} px`);
    if (n < 5) await foto(a, `r-modulo${n}-390`);
    const antes = a.url(); await boton.click(); await a.waitForURL((u) => String(u) !== antes);
  }
  const b = await nueva(390); await b.context().addInitScript((x) => { for (const k in x) localStorage.setItem(k, x[k]); }, await a.evaluate(() => ({ ...localStorage })));
  await b.goto(`${base}/aula/biblioteca`); await b.getByText('16 peticiones').waitFor(); await b.locator('details').first().locator('summary').click(); await b.getByRole('button', { name: 'Copiar la petición' }).first().waitFor();
  assert(await b.evaluate(() => document.documentElement.scrollWidth) <= 390, 'la biblioteca desborda'); await foto(b, 'r-biblioteca-390');
  await b.setViewportSize({ width: 1280, height: 800 }); await foto(b, 'r-biblioteca-1280');
  await b.goto(`${base}/aula/curso/02-para-que-sirve-en-tu-puesto`); await b.locator('video').waitFor(); await foto(b, 'r-modulo2-1280');
  await a.getByLabel('Tu nombre y apellidos').fill('Ana Núñez Íñigo'); await a.getByRole('button', { name: 'Empezar' }).click();
  const responder = async (bien) => { await a.locator('fieldset').nth(9).waitFor(); for (const f of await a.locator('fieldset').all()) { const t = await f.locator('legend').innerText(); const q = banco.find((x) => t.includes(x.pregunta)); assert(q, t);
    const i = (await f.locator('label').allInnerTexts()).findIndex((o) => (o.trim() === q.opciones[0].trim()) === bien); await f.locator('input').nth(i).check(); } await a.getByRole('button', { name: 'Entregar' }).click(); };
  await responder(false); await a.getByRole('heading', { name: /Todavía no: 0/ }).waitFor(); await foto(a, 'r-suspenso-390');
  await a.getByRole('button', { name: 'Repetir la evaluación' }).click(); await responder(true); await a.getByRole('heading', { name: /Aprobado: 100/ }).waitFor();
  const codigo = (await a.getByText('Tu certificado está emitido').innerText()).match(/ALF-\w{5}-\w{5}/)[0];
  await bajar(a, 'Descargar mi certificado');
  ok('curso completo en el móvil, suspenso, aprobado y certificado en PDF');

  // Cualquiera comprueba el código, y la gerencia baja el dossier
  const x = await nueva(1280); await x.goto(`${base}/certificado/${codigo}`); await x.getByText('Ana Núñez Íñigo').waitFor(); await foto(x, 'r-verificado-1280');
  await x.goto(`${base}/certificado/ALF-AAAAA-AAAAA`); await x.waitForLoadState('networkidle'); assert(!(await x.content()).includes('Ana Núñez')); await foto(x, 'r-no-existe-1280');
  await g.reload(); await g.getByText('Ana Núñez Íñigo').first().waitFor(); await bajar(g, 'Descargar el dossier'); await bajar(g, 'Descargar el kit');
  ok('verificación pública, dossier y kit de gerencia');
  const raros = errores.filter((e) => !/certificado\/ALF-AAAAA.*404/.test(e)); assert.deepEqual(raros, [], 'errores en la consola');
} finally { await nav?.close(); srv.kill(); }
