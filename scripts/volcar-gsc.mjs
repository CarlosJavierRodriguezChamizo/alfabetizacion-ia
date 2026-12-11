#!/usr/bin/env node
/** Search Console → scripts/datos/gsc.json (28 días y los 28 anteriores). Sin credenciales avisa y no falla. */
import { createSign } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
const { GSC_SERVICE_ACCOUNT_JSON: cuenta, GSC_SITE_URL: sitio } = process.env;
if (!cuenta || !sitio) { console.warn('⚠ sin credenciales de Search Console: no se vuelca nada'); process.exit(0); }
const c = JSON.parse(cuenta), ahora = Math.floor(Date.now() / 1000), b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const base = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({ iss: c.client_email, scope: 'https://www.googleapis.com/auth/webmasters.readonly', aud: 'https://oauth2.googleapis.com/token', iat: ahora, exp: ahora + 3600 })}`;
const jwt = `${base}.${createSign('RSA-SHA256').update(base).sign(c.private_key, 'base64url')}`;
const pedir = async (u, o) => { const r = await fetch(u, o); if (!r.ok) throw new Error(`HTTP ${r.status} en ${new URL(u).pathname}`); return r.json(); };
const { access_token } = await pedir('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }) });
const dia = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
const consulta = async (desde, hasta, dimensions = [], rowLimit = 200) => (await pedir(`https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(sitio)}/searchAnalytics/query`, {
  method: 'POST', headers: { Authorization: `Bearer ${access_token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ startDate: desde, endDate: hasta, dimensions, rowLimit }) })).rows ?? [];
const datos = { generado: new Date().toISOString(), periodo: { desde: dia(30), hasta: dia(3) }, total: (await consulta(dia(30), dia(3)))[0] ?? null, anterior: (await consulta(dia(58), dia(31)))[0] ?? null,
  paginas: await consulta(dia(30), dia(3), ['page']), consultas: await consulta(dia(30), dia(3), ['query']), por_dia: await consulta(dia(30), dia(3), ['date']) };
await mkdir(new URL('./datos/', import.meta.url), { recursive: true });
await writeFile(new URL('./datos/gsc.json', import.meta.url), JSON.stringify(datos, null, 1));
console.log(`✓ Search Console: ${datos.paginas.length} páginas, ${datos.consultas.length} consultas`);
