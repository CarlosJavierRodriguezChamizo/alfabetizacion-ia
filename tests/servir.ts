/** Web + API en local contra el simulador: `npm run local`. Sin cuentas ni claves reales.
 *  Crea una empresa y un enlace de acceso al arrancar, y enseña los correos en /_correos. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync, readFileSync, statSync } from 'node:fs';
import Stripe from 'stripe';
import { crearSimulador, eventoPago } from './simulador.js';

const PUERTO = Number(process.env.PORT ?? 4400), dist = new URL('../dist/', import.meta.url);
process.env.SITE_ORIGIN = `http://localhost:${PUERTO}`;
const sim = await crearSimulador(process.env.SITE_ORIGIN);
const { rewrites } = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8')) as { rewrites: { source: string; destination: string }[] };
const reglas = rewrites.map((r) => [new RegExp(`^${r.source.replace(/:\w+/g, '[^/]+')}$`), r.destination] as const);
const TIPOS: Record<string, string> = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', woff2: 'font/woff2', json: 'application/json', txt: 'text/plain; charset=utf-8', xml: 'application/xml', jpg: 'image/jpeg', webp: 'image/webp', avif: 'image/avif' };

async function responder(req: Request): Promise<Response> {
  let p = decodeURIComponent(new URL(req.url).pathname);
  if (p === '/_correos') return new Response(sim.correos.map((c) => `Para: ${c.to}\nAsunto: ${c.subject}\n\n${c.text}`).join(`\n\n${'─'.repeat(60)}\n\n`), { headers: { 'Content-Type': TIPOS.txt } });
  if (p.startsWith('/auth/v1/')) return sim.auth(p.slice(9), req);
  const video = p.match(/^\/storage\/v1\/object\/sign\/curso\/([a-z0-9-]+\.mp4)$/)?.[1];
  if (video) {
    const f = await readFile(new URL(`../videos/${video}`, import.meta.url)).catch(() => null), m = req.headers.get('range')?.match(/bytes=(\d+)-(\d*)/);
    if (!f) return new Response(null, { status: 404 });
    const de = Number(m?.[1] ?? 0), a = m?.[2] ? Number(m[2]) : f.length - 1;
    return new Response(f.subarray(de, a + 1), { status: m ? 206 : 200, headers: { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', ...(m && { 'Content-Range': `bytes ${de}-${a}/${f.length}` }) } });
  }
  const api = p.match(/^\/api\/([a-z-]+)$/)?.[1];
  if (api && existsSync(new URL(`../api/${api}.ts`, import.meta.url))) { const f = (await import(`../api/${api}.ts`))[req.method]; return f ? f(req) : new Response(null, { status: 405 }); }
  for (const [re, d] of reglas) if (re.test(p)) p = d;
  for (const c of [p, `${p}.html`, `${p === '/' ? '' : p}/index.html`]) {
    const u = new URL(`.${c}`, dist);
    if (u.href.startsWith(dist.href) && existsSync(u) && statSync(u).isFile()) return new Response(await readFile(u), { headers: { 'Content-Type': TIPOS[u.pathname.split('.').pop()!] ?? 'application/octet-stream' } });
  }
  return new Response(await readFile(new URL('404.html', dist)), { status: 404, headers: { 'Content-Type': TIPOS.html } });
}
createServer(async (q, s) => {
  const trozos: Buffer[] = []; for await (const t of q) trozos.push(t as Buffer);
  const r = await responder(new Request(`http://localhost:${PUERTO}${q.url}`, { method: q.method, headers: q.headers as Record<string, string>, body: ['GET', 'HEAD'].includes(q.method!) ? undefined : Buffer.concat(trozos) })).catch((e) => new Response(String(e), { status: 500 }));
  s.writeHead(r.status, Object.fromEntries(r.headers)); s.end(Buffer.from(await r.arrayBuffer()));
}).listen(PUERTO, '127.0.0.1');

const pago = eventoPago();
await (await import('../api/stripe-webhook.js')).POST(new Request('http://x.test', { method: 'POST', body: pago, headers: { 'stripe-signature': new Stripe('sk_test_x').webhooks.generateTestHeaderString({ payload: pago, secret: 'whsec_simulado' }) } }));
console.log(`Listo en http://localhost:${PUERTO}  (correos en /_correos)`);
