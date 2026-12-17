#!/usr/bin/env node
/** Cifras de negocio. `volcar` corre en GitHub Actions; `resumen` y `embudo` leen el volcado.
 *  Al repositorio solo llegan agregados. `facturas` imprime por pantalla y nunca escribe en disco. */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
const ruta = new URL('./datos/negocio.json', import.meta.url);
const [orden, ...args] = process.argv.slice(2);
const eur = (c) => `${(c / 100).toFixed(2).replace('.', ',')} €`;
const datos = async () => { try { return JSON.parse(await readFile(ruta, 'utf8')); } catch { console.log('SIN DATOS: todavía no existe scripts/datos/negocio.json'); process.exit(0); } };
const stripe = async () => { const { default: S } = await import('stripe'); return new S(process.env.STRIPE_SECRET_KEY); };

if (orden === 'volcar') {
  const { SUPABASE_URL: u, SUPABASE_SERVICE_ROLE_KEY: k } = process.env;
  if (!u || !k) { console.warn('⚠ sin credenciales de Supabase: no se vuelca nada'); process.exit(0); }
  const r = await fetch(`${u}/rest/v1/rpc/cifras_negocio`, { method: 'POST', headers: { apikey: k, Authorization: `Bearer ${k}`, 'Content-Type': 'application/json' }, body: '{}' });
  if (!r.ok) { console.error(`✗ Supabase: HTTP ${r.status}`); process.exit(1); }
  const d = await r.json();
  if (process.env.STRIPE_SECRET_KEY) {
    const meses = {};
    for await (const c of (await stripe()).charges.list({ created: { gte: Math.floor(Date.now() / 1000) - 400 * 86400 }, limit: 100 })) {
      if (!c.paid) continue;
      const m = new Date(c.created * 1000).toISOString().slice(0, 7); (meses[m] ??= { cobrado_cent: 0, devuelto_cent: 0 }); meses[m].cobrado_cent += c.amount; meses[m].devuelto_cent += c.amount_refunded;
    }
    d.stripe_por_mes_con_iva = meses;
  }
  if (/@/.test(JSON.stringify(d))) { console.error('✗ el volcado contiene algo que parece un correo: no se escribe'); process.exit(1); }
  await mkdir(new URL('./datos/', import.meta.url), { recursive: true });
  await writeFile(ruta, JSON.stringify(d, null, 2)); console.log('✓ scripts/datos/negocio.json');
} else if (orden === 'resumen') {
  const d = await datos();
  console.log(`Datos del ${d.generado.slice(0, 10)}`);
  for (const [m, v] of Object.entries(d.ventas_por_mes).sort()) console.log(`${m}: ${v.ventas} ventas, ${eur(v.importe_cent)} sin IVA, ticket medio ${eur(v.importe_cent / v.ventas)}`);
  if (!Object.keys(d.ventas_por_mes).length) console.log('Sin ventas');
  console.log(`Empresas con licencia: ${d.licencias_activas} · Certificados: ${d.certificados} · Leads (7 d): ${d.leads_7d} · Partners con ventas: ${d.partners_activos}`);
} else if (orden === 'embudo') {
  const { embudo_30d: e } = await datos();
  let previo;
  for (const p of ['diagnostico_inicio', 'diagnostico_fin', 'precios_vista', 'checkout_inicio', 'pago_ok', 'invitacion_enviada', 'modulo_completado', 'certificado_emitido']) {
    const n = e[p] ?? 0; console.log(`${p.padEnd(22)} ${String(n).padStart(6)}${previo ? `  ${((n / previo) * 100).toFixed(1)} % del paso anterior` : ''}`); previo = n;
  }
  console.log('\nReto «¿Real o falso?» (el correo dejado sale en GA4 como reto_lead)');
  previo = undefined;
  for (const p of ['reto_inicio', 'reto_fin', 'reto_resultado']) {
    const n = e[p] ?? 0; console.log(`${p.padEnd(22)} ${String(n).padStart(6)}${previo ? `  ${((n / previo) * 100).toFixed(1)} % del paso anterior` : ''}`); previo = n;
  }
} else if (orden === 'facturas') {
  const mes = args[args.indexOf('--mes') + 1];
  if (!args.includes('--mes') || !/^\d{4}-\d{2}$/.test(mes ?? '')) { console.error('Uso: negocio.mjs facturas --mes AAAA-MM > ruta-fuera-del-repo.csv'); process.exit(1); }
  const [a, m] = mes.split('-').map(Number), seg = (f) => Math.floor(f / 1000);
  const csv = (v) => { const s = String(v ?? ''); return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`; };
  console.log('numero,fecha,cliente,cif,base,iva,total');
  for await (const f of (await stripe()).invoices.list({ created: { gte: seg(Date.UTC(a, m - 1, 1)), lt: seg(Date.UTC(a, m, 1)) }, status: 'paid', limit: 100 }))
    console.log([f.number, new Date(f.created * 1000).toISOString().slice(0, 10), f.customer_name, f.customer_tax_ids?.[0]?.value, (f.total_excluding_tax ?? f.total) / 100, (f.total - (f.total_excluding_tax ?? f.total)) / 100, f.total / 100].map(csv).join(','));
} else { console.error('Uso: negocio.mjs volcar | resumen | embudo | facturas --mes AAAA-MM'); process.exit(1); }
