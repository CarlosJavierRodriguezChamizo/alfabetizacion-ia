/** Graba un vídeo del curso: node scripts/videos/grabar.mjs modulo-2-demo
 *  El guion da la locución entera (locucion + texto por tramo; los tiempos los saca alinear.mjs) o un audio por tramo.
 *  Pantalla real del aula (simulador local, sin datos de nadie) y de scripts/videos/hoja.html; la voz sale de
 *  videos/audio/. Deja videos/<nombre>.mp4 y src/content/curso/_videos/<nombre>.vtt. Necesita ffmpeg y
 *  PUBLIC_SUPABASE_URL=http://localhost:4417 PUBLIC_SUPABASE_ANON_KEY=local npm run build */
import { execFileSync, spawn } from 'node:child_process';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { micromark } from 'micromark';
import { gfmTable, gfmTableHtml } from 'micromark-extension-gfm-table';
import { alinear } from './alinear.mjs';
// PUERTO cambia el del simulador, para grabar dos vídeos a la vez desde sesiones distintas
const nombre = process.argv[2], raiz = new URL('../../', import.meta.url).pathname, PUERTO = Number(process.env.PUERTO ?? 4417), base = `http://localhost:${PUERTO}`;
// Curso principal: modulo-3-idea (modulo-3.mjs exporta { idea, demo, error, caso }; el 2 va en un archivo por vídeo).
// Cursos de herramientas: chatgpt-inicial-1-idea → scripts/videos/chatgpt-inicial/modulo-1.mjs, con sus respuestas e imágenes
const herr = nombre.match(/^([a-z]+-(?:inicial|intermedio|avanzado))-(\d)-([a-z-]+)$/);
const [, curso, num, parte] = herr ?? [null, null, ...nombre.match(/^modulo-(\d)-([a-z-]+)$/).slice(1)], ENSAYO = process.argv.includes('--ensayo');
const carpeta = curso ? `${curso}/` : '';
const { tramos, locucion = `largos/${nombre}.mp3`, portada, despedida, leido = [], nota } = !curso && num === '2' ? await import(`./${nombre}.mjs`) : (await import(`./${carpeta}modulo-${num}.mjs`)).default[parte];
const respuestas = JSON.parse(await readFile(new URL(`./${carpeta}respuestas.json`, import.meta.url), 'utf8').catch(() => '{}'));
const destinoVtt = curso ? `src/content/cursos/${curso}/_videos/` : 'src/content/curso/_videos/';
if (ENSAYO) {
  // Sin voz: ejecuta cada paso y guarda una foto por tramo, para ver las pantallas antes de gastar créditos
  tramos.forEach((t) => { const trozos = t.texto.match(/[^.?!…]+[.?!…»]+/g).flatMap((f) => f.trim().split(/(?<=[,:;])\s/)); let u = -1;
    t.frase = (q) => { const n = trozos.findIndex((x) => x.includes(q)); if (n < 0) throw new Error(`«${q}» no está entera en un trozo: ${trozos.join(' | ')}`); if (n < u) throw new Error(`«${q}» suena antes que el paso anterior`); u = n; return 0; }; });
} else if (!tramos[0].audio) {
  const r = alinear(`${raiz}videos/audio/${locucion}`, tramos.map((t) => t.texto));
  if (r.raros.length) console.warn('⚠ ritmo raro, revisa el corte:', r.raros);
  // Lo que se escribe como suena y se lee de otra forma
  tramos.forEach((t, i) => Object.assign(t, r.tramos[i], { subs: r.tramos[i].subs.map(([s, x]) => [s, x.replace('columna be', 'columna B').replace('columna ce', 'columna C')].map((y, j) => (j ? leido.reduce((z, [a, b]) => z.replace(a, b), y) : y))) }));
}
const original = (i) => (!tramos[0].audio ? ['-ss', String(tramos[i].ini), '-t', String(tramos[i].fin - tramos[i].ini), '-i', `${raiz}videos/audio/${locucion}`] : ['-i', `${raiz}videos/audio/${tramos[i].audio}`]);
// Una carpeta por vídeo: varias sesiones graban a la vez y cada una borra la suya
const tmp = `${raiz}videos/.tmp-${nombre}`; await rm(tmp, { recursive: true, force: true }); await mkdir(tmp, { recursive: true });
// Ritmo: la voz va algo más lenta que la original y entre frases hay siempre una pausa completa
const VELOCIDAD = 0.92, PAUSA = 0.8, ENTRE_TRAMOS = 1, HZ = 48000;
const audio = (i) => `${tmp}/voz-${i}.wav`;
const ritmos = tramos.map(({ pausas = [] }, i) => {
  if (ENSAYO) return { d: 0, ruido: 0, a: () => 0 };
  const crudo = execFileSync('ffmpeg', ['-v', 'error', ...original(i), '-af', `atempo=${VELOCIDAD}`, '-ac', '1', '-ar', String(HZ), '-f', 's16le', '-'], { maxBuffer: 1e9 });
  const x = new Int16Array(crudo.buffer, crudo.byteOffset, crudo.length >> 1), v = HZ / 100, trozos = [], cortes = []; let desde = 0;
  for (const [a, b] of pausas) {
    // Se corta en el punto más callado entre las dos frases, para no partir ningún sonido
    let mejor = Infinity, c = 0; for (let k = Math.round((a / VELOCIDAD - 0.06) * HZ); k < (b / VELOCIDAD + 0.04) * HZ; k += v / 4) { let e = 0; for (let j = k - v; j < k + v; j++) e += x[j] ** 2; if (e < mejor) { mejor = e; c = k; } }
    const extra = Math.max(0, PAUSA - (b - a) / VELOCIDAD), t = x.slice(desde, c), sig = x.subarray(c, c + v);
    for (let j = 0; j < v; j++) { t[t.length - 1 - j] *= j / v; sig[j] *= j / v; }
    trozos.push(t, new Int16Array(Math.round(extra * HZ))); cortes.push([(a + b) / 2, extra, Math.sqrt(mejor / v / 2)]); desde = c;
  }
  trozos.push(x.slice(desde)); const todo = Buffer.concat(trozos.map((t) => Buffer.from(t.buffer)));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 's16le', '-ar', String(HZ), '-ac', '1', '-i', '-', audio(i)], { input: todo });
  return { d: todo.length / 2 / HZ, ruido: Math.max(0, ...cortes.map((c) => c[2])), a: (s) => s / VELOCIDAD + cortes.reduce((n, [p, e]) => n + (s >= p ? e : 0), 0) };
});
const srv = spawn(process.execPath, ['--import', 'tsx', 'tests/servir.ts'], { cwd: raiz, env: { ...process.env, PORT: PUERTO }, stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((ok, no) => { srv.stdout.on('data', (d) => String(d).includes('Listo') && ok()); srv.on('exit', () => no(new Error('el servidor no ha arrancado'))); });
const pausa = (ms) => new Promise((r) => setTimeout(r, ms));
let nav;
try {
  nav = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
  const ctx = await nav.newContext({ viewport: { width: 1920, height: 1080 }, locale: 'es-ES' });
  const tipos = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
  await ctx.route('**/_hoja/**', async (r) => { const f = decodeURIComponent(r.request().url().split('/').pop()), ext = f.split('.').pop(); return r.fulfill(tipos[ext] ? { contentType: tipos[ext], path: `${raiz}scripts/videos/${carpeta}imagenes/${f}` } : r.request().url().endsWith('.css') ? { contentType: 'text/css', path: `${raiz}src/styles/tokens.css` } : { contentType: 'text/html', path: `${raiz}scripts/videos/hoja.html` }); });
  const a = await ctx.newPage(), h = await ctx.newPage();
  // Los cursos de herramientas solo usan la hoja y el cartel: no entran en el aula, así el dist vale para cualquier PUERTO
  if (!curso) {
    const enlace = (await (await fetch(`${base}/_correos`)).text()).match(/http:\/\/localhost:\d+\/aula\/entrar#\S+/)[0];
    await a.goto(enlace); await a.getByRole('button', { name: 'Entrar en el aula' }).click(); await a.waitForURL(`${base}/aula`);
  }
  // Letra más grande y un puntero visible: el navegador sin ventana no pinta el suyo
  await a.addInitScript(() => addEventListener('DOMContentLoaded', () => { document.documentElement.style.zoom = 1.6; const p = document.createElement('div'); p.id = 'puntero'; p.innerHTML = '<svg width="34" height="34" viewBox="0 0 24 24"><path d="M4 2l15 11-7 1-4 7z" fill="#14213A" stroke="#fff" stroke-width="1.6"/></svg>'; p.style.cssText = 'position:fixed;left:0;top:0;z-index:99;pointer-events:none;transform:translate(600px,420px);transition:transform .9s cubic-bezier(.3,.1,.2,1)'; document.documentElement.append(p); }));
  if (!curso) { await a.goto(`${base}/aula?curso=alfabetizacion`); await a.getByText('2. Para qué sirve').waitFor(); }
  await h.goto(`${base}/_hoja/`); await h.evaluate(([n, c]) => (c ? window.cartel(`/capturas/${c}/cartel.webp`) : window.modulo(n)), [num, curso]); await h.evaluate(() => document.fonts.ready);
  await Promise.all([a, h].map((p) => p.evaluate(() => Promise.all([...document.images].map((i) => { i.loading = 'eager'; return i.decode().catch(() => {}); })))));

  const fotos = []; let n = 0, activa, parar = false;
  const bucle = (async () => { while (!parar) { if (!activa) { await pausa(5); continue; } const t = Date.now(), b = await activa.screenshot({ type: 'jpeg', quality: 95, timeout: 800 }).catch(() => null); if (b) { const f = `${tmp}/${String(n++).padStart(5, '0')}.jpg`; await writeFile(f, b); fotos.push([t, f]); } await pausa(1); } })();
  const enHoja = (f) => (...x) => { activa = h; return h.evaluate(([f, x]) => window[f](...x), [f, x]); };
  const hoja = Object.fromEntries(['pantalla', 'foco', 'sinfoco', 'ver', 'escribir', 'limpiar', 'responder', 'marcar', 'partes', 'textos', 'senalar', 'bajar', 'subrayar', 'cambiar', 'clase', 'filas', 'fila', 'celda', 'regla', 'tabla', 'todas', 'docu', 'anade', 'marca', 'cambia', 'rellena', 'lista', 'paso', 'pie'].map((f) => [f, enHoja(f)]));
  const aula = {
    abrir: async () => { await a.bringToFront(); activa = a; },
    pulsar: async (t) => { const e = a.getByRole('link', { name: t }); await e.evaluate((x) => { const r = x.getBoundingClientRect(), z = 1.6; document.querySelector('#puntero').style.transform = `translate(${(r.left + 260) / z}px,${(r.top + r.height / 2) / z}px)`; }); await pausa(950); activa = null; await e.click(); await a.locator('.prosa h2').first().waitFor(); activa = a; },
    bajarA: (t) => a.evaluate((t) => { const e = [...document.querySelectorAll('.prosa h2, .prosa h3')].find((x) => x.textContent.includes(t)), de = scrollY, a = de + e.getBoundingClientRect().top - 120, ini = performance.now(); (function f(n) { const k = Math.min(1, (n - ini) / 1500), s = k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2; scrollTo({ top: de + (a - de) * s, behavior: 'instant' }); if (k < 1) requestAnimationFrame(f); })(ini); }, t),
  };
  await h.evaluate(([p, d, n]) => window.textos({ titulo: p[0], subtitulo: p[1], final: d[0], final2: d[1], ...(n && { nota: n }) }), [portada, despedida, nota]);
  const marcas = [];
  for (const [i, t] of tramos.entries()) {
    const { d, a: alRitmo, ruido } = ritmos[i], ini = Date.now(); marcas.push({ ini, d });
    const hasta = (s) => pausa(Math.max(0, ini + s * 1000 - Date.now()));
    await t.hacer({ hoja: { ...hoja, escribir: (x, ms, nueva) => hoja.escribir(x, ENSAYO ? 1 : (ms ?? x.length * 42) / VELOCIDAD, nueva), imagen: (f) => hoja.responder(`<img src="/_hoja/${f}" alt="">`, 'si'), contestar: (id, tipo) => hoja.responder(micromark(respuestas[id], { extensions: [gfmTable()], htmlExtensions: [gfmTableHtml()] }), tipo), ver: async (x) => { await h.bringToFront(); await hoja.ver(x); } }, aula, espera: (s) => hasta(alRitmo(s)), frase: (x, mas = 0) => hasta(alRitmo(t.frase(x) + mas)) }); if (ENSAYO) { await pausa(1500); await mkdir(`${raiz}videos/ensayo`, { recursive: true }); await h.screenshot({ path: `${raiz}videos/ensayo/${nombre}-${String(i + 1).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 80 }); continue; }
    await hasta(d + (i === tramos.length - 1 ? 2 : ENTRE_TRAMOS));
    console.log(`tramo ${i + 1}: ${d.toFixed(1)} s (nivel en los cortes: ${ruido.toFixed(0)} de 32768)`);
  }
  const fin = Date.now(); parar = true; await bucle;
  if (ENSAYO) { console.log(`✓ ${nombre}: ${tramos.length} tramos, ${tramos.reduce((n, t) => n + t.texto.length, 0)} letras`); process.exitCode = 0; throw null; }
  const t0 = marcas[0].ini; while (fotos.length > 1 && fotos[1][0] <= t0) fotos.shift();
  await writeFile(`${tmp}/lista.txt`, fotos.map(([t, f], i) => `file '${f}'\nduration ${(((fotos[i + 1]?.[0] ?? fin) - (i ? t : t0)) / 1000).toFixed(3)}`).join('\n') + `\nfile '${fotos.at(-1)[1]}'\n`);
  // Una captura colgada deja la imagen congelada mientras la voz sigue: mejor no dar el vídeo por bueno
  const parones = fotos.slice(1).map(([t], i) => [(t - fotos[i][0]) / 1000, (fotos[i][0] - t0) / 1000]).filter(([d]) => d > 1.5);
  if (parones.length) throw new Error(`imagen congelada: ${parones.map(([d, s]) => `${d.toFixed(1)} s en el segundo ${s.toFixed(0)}`).join(', ')}`);
  const hms = (s) => new Date(s * 1000).toISOString().slice(11, 23);
  const vtt = `${raiz}${destinoVtt}${nombre}.vtt`; await mkdir(`${raiz}${destinoVtt}`, { recursive: true });
  await writeFile(vtt, `WEBVTT\n\nNOTE segundos ${((fin - t0) / 1000).toFixed(1)}\n\n` + tramos.flatMap((t, i) => t.subs.map(([s, x], j) => { const o = (marcas[i].ini - t0) / 1000, sig = t.subs[j + 1]?.[0]; return `${hms(o + ritmos[i].a(s))} --> ${hms(o + (sig === undefined ? marcas[i].d + 0.3 : ritmos[i].a(sig)))}\n${x}\n`; })).join('\n'));
  const audios = tramos.flatMap((_, i) => ['-i', audio(i)]), mezcla = marcas.map((m, i) => `[${i + 2}:a]aresample=48000,adelay=${m.ini - t0}:all=1[a${i}]`).join(';');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', `${tmp}/lista.txt`, '-i', vtt, ...audios, '-filter_complex', `${mezcla};${marcas.map((_, i) => `[a${i}]`).join('')}amix=inputs=${marcas.length}:normalize=0:duration=longest,loudnorm=I=-16:TP=-1.5,aresample=48000,apad[a];[0:v]fps=30,format=yuv420p[v]`,
    '-map', '[v]', '-map', '[a]', '-map', '1:s', '-c:v', 'libx264', '-crf', '24', '-preset', 'slow', '-tune', 'stillimage', '-c:a', 'aac', '-b:a', '128k', '-c:s', 'mov_text', '-metadata:s:s:0', 'language=spa', '-t', String((fin - t0) / 1000), '-movflags', '+faststart', `${raiz}videos/${nombre}.mp4`]);
  console.log(`${fotos.length} fotogramas (${(fotos.length / ((fin - t0) / 1000)).toFixed(1)} por segundo) → videos/${nombre}.mp4`);
} catch (e) { if (e) throw e; } finally { await nav?.close(); srv.kill(); await rm(tmp, { recursive: true, force: true }); }
