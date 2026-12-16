/** Simulador local: Postgres real (PGlite) con la migración del proyecto, y dobles de Supabase
 *  Auth, Resend y Stripe en el nivel de red. El código que se prueba es el de producción. */
import { PGlite } from '@electric-sql/pglite';
import { readdir, readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';

export interface CorreoEnviado { to: string; subject: string; text: string; attachments?: { filename: string; content: unknown }[] }

export async function crearSimulador(SUPA = 'http://supabase.test') {
  Object.assign(process.env, {
    SUPABASE_URL: SUPA, SUPABASE_SERVICE_ROLE_KEY: 'servicio-prueba', STRIPE_SECRET_KEY: 'sk_test_simulada', STRIPE_WEBHOOK_SECRET: 'whsec_simulado',
    RESEND_API_KEY: 're_simulada', MAIL_FROM: 'Alfabetización en IA <avisos@aeia.test>', ALERT_EMAIL: 'dueno@aeia.test', SAL_INTERNA: 'sal-de-prueba', NEGOCIO_READ_TOKEN: 'lectura-prueba',
  });
  const db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; create table auth.users (id uuid primary key, email text unique);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated, service_role; grant execute on function auth.uid() to anon, authenticated, service_role;
    alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;`);
  const dir = new URL('../supabase/migrations/', import.meta.url);
  for (const f of (await readdir(dir)).sort()) await db.exec(await readFile(new URL(f, dir), 'utf8'));

  const correos: CorreoEnviado[] = [];
  const stripeRecibido: { ruta: string; datos: URLSearchParams }[] = [];
  const enlaces = new Map<string, string>();
  const claves = new Map<string, string>();
  const estado = { correoFalla: false, codigoTecleado: '' };
  const cupones = new Map<string, URLSearchParams>();
  const promos = new Map<string, { id: string; object: string; code: string; active: boolean }>();
  const j = (d: unknown, status = 200) => new Response(JSON.stringify(d), { status, headers: { 'Content-Type': 'application/json' } });
  const usuario = (id: string, email: string) => ({ id, email, aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: new Date().toISOString() });
  const porId = async (id: string) => (await db.query<{ id: string; email: string }>('select * from auth.users where id = $1', [id])).rows[0];
  const sesionDe = (u: { id: string; email: string }) => {
    const b = (o: unknown) => Buffer.from(JSON.stringify(o)).toString('base64url');
    const exp = Math.floor(Date.now() / 1000) + 3600;
    return { access_token: `${b({ alg: 'HS256', typ: 'JWT' })}.${b({ sub: u.id, exp })}.x`, token_type: 'bearer', expires_in: 3600, expires_at: exp, refresh_token: u.id, user: usuario(u.id, u.email) };
  };

  async function auth(ruta: string, req: Request): Promise<Response> {
    if (ruta === 'user') {
      const id = JSON.parse(Buffer.from(req.headers.get('authorization')?.split('.')[1] ?? '', 'base64url').toString() || '{}').sub;
      const u = id && (await porId(id));
      return u ? j(usuario(u.id, u.email)) : j({ code: 'bad_jwt', msg: 'bad jwt' }, 401);
    }
    if (ruta === 'admin/generate_link') {
      const { email } = await req.json();
      let [u] = (await db.query<{ id: string; email: string }>('select * from auth.users where email = $1', [email])).rows;
      const nuevo = !u;
      if (nuevo) { u = { id: randomUUID(), email }; await db.query('insert into auth.users values ($1, $2)', [u.id, email]); }
      const h = randomUUID().replace(/-/g, ''); enlaces.set(h, u.id);
      return j({ ...usuario(u.id, email), action_link: `${SUPA}/x`, email_otp: '000000', hashed_token: h, verification_type: nuevo ? 'signup' : 'magiclink', redirect_to: '' });
    }
    if (ruta === 'verify') {
      const { token_hash } = await req.json(); const id = enlaces.get(token_hash); enlaces.delete(token_hash);
      return id ? j(sesionDe((await porId(id))!)) : j({ code: 'otp_expired', msg: 'Token has expired' }, 403);
    }
    if (ruta === 'token') { const { refresh_token } = await req.json(); const u = await porId(refresh_token); return u ? j(sesionDe(u)) : j({ msg: 'no' }, 400); }
    if (ruta === 'logout') return new Response(null, { status: 204 });
    return j({ msg: 'no simulado' }, 404);
  }

  const original = globalThis.fetch;
  globalThis.fetch = (async (entrada: RequestInfo | URL, init?: RequestInit) => {
    const req = new Request(entrada, init); const u = new URL(req.url);
    if (u.origin === SUPA) {
      if (u.pathname.startsWith('/auth/v1/')) return auth(u.pathname.slice(9), req);
      if (u.pathname.startsWith('/storage/v1/object/sign/curso')) return j((await req.json()).paths.map((path: string) => ({ path, error: null, signedURL: `/object/sign/curso/${path}?token=prueba` })));
      const fn = u.pathname.match(/^\/rest\/v1\/rpc\/(\w+)$/)?.[1];
      if (!fn) return j({ message: 'solo rpc' }, 404);
      const args = JSON.parse((await req.text()) || '{}'); const ks = Object.keys(args);
      try {
        const r = await db.transaction(async (t) => {
          await t.exec('set local role service_role');
          return t.query<{ r: unknown }>(`select public.${fn}(${ks.map((k, i) => `${k} => $${i + 1}`).join(', ')}) as r`, ks.map((k) => args[k]));
        });
        return j(r.rows[0].r ?? null);
      } catch (e) { return j({ code: 'PG', message: (e as Error).message }, 400); }
    }
    if (u.host === 'api.resend.com') {
      if (estado.correoFalla) return j({ name: 'application_error', message: 'caído', statusCode: 500 }, 500);
      const c = await req.json(); const k = req.headers.get('idempotency-key');
      if (k && claves.has(k)) return j({ id: claves.get(k) });
      correos.push(c); if (k) claves.set(k, 'x'); return j({ id: 'correo' });
    }
    if (u.host === 'api.stripe.com') {
      const datos = new URLSearchParams(await req.text()); stripeRecibido.push({ ruta: u.pathname, datos });
      if (u.pathname === '/v1/prices') return j({ object: 'list', data: [{ id: `price_${u.searchParams.get('lookup_keys[0]')}`, object: 'price', unit_amount: 19900, currency: 'eur', product: 'prod_planes' }], has_more: false });
      // Cupón de afiliados y sus códigos promocionales.
      if (u.pathname.startsWith('/v1/coupons')) {
        if (req.method === 'POST') { cupones.set(datos.get('id')!, datos); return j({ id: datos.get('id'), object: 'coupon' }); }
        const id = decodeURIComponent(u.pathname.split('/')[3]);
        return cupones.has(id) ? j({ id, object: 'coupon' }) : j({ error: { type: 'invalid_request_error', message: 'No such coupon' } }, 404);
      }
      if (u.pathname === '/v1/promotion_codes') {
        if (req.method === 'POST') {
          const code = datos.get('code')!;
          if ([...promos.values()].some((p) => p.code === code)) return j({ error: { type: 'invalid_request_error', message: 'exists' } }, 400);
          const p = { id: `promo_${promos.size + 1}`, object: 'promotion_code', code, active: true }; promos.set(p.id, p); return j(p);
        }
        const code = u.searchParams.get('code');
        return j({ object: 'list', data: [...promos.values()].filter((p) => p.code === code && p.active), has_more: false });
      }
      const promo = u.pathname.match(/^\/v1\/promotion_codes\/(\w+)$/)?.[1];
      if (promo && promos.has(promo)) { const p = promos.get(promo)!; if (datos.get('active') === 'false') p.active = false; return j(p); }
      const sesion = u.pathname.match(/^\/v1\/checkout\/sessions\/(\w+)$/)?.[1];
      if (sesion) {
        const code = estado.codigoTecleado; const p = [...promos.values()].find((x) => x.code === code);
        return j({ id: sesion, object: 'checkout.session', discounts: p ? [{ coupon: 'afiliados-10', promotion_code: p }] : [] });
      }
      if (u.pathname === '/v1/checkout/sessions') return j({ id: 'cs_test_1', object: 'checkout.session', url: 'https://checkout.stripe.com/c/pay/cs_test_1' });
      if (u.pathname === '/v1/billing_portal/sessions') return j({ id: 'bps_1', url: 'https://billing.stripe.com/p/session/1' });
      return j({ error: { message: 'no simulado' } }, 404);
    }
    return original(entrada, init);
  }) as typeof fetch;

  return { db, correos, stripeRecibido, estado, auth, promos, cerrar: async () => { globalThis.fetch = original; await db.close(); } };
}
export type Simulador = Awaited<ReturnType<typeof crearSimulador>>;

/** Eventos de la suscripción: factura de un año más, fallo de cobro y cambios (cancelar o reactivar). */
export function eventoFactura(o: { factura: string; evento: string; motivo?: string; tipo?: string; plan?: string; cliente?: string; intento?: number }) {
  return JSON.stringify({ id: o.evento, object: 'event', type: o.tipo ?? 'invoice.paid', data: { object: {
    id: o.factura, object: 'invoice', billing_reason: o.motivo ?? 'subscription_cycle', customer: o.cliente ?? 'cus_1', customer_email: 'gerencia@taller.test',
    total: 24079, total_excluding_tax: 19900, attempt_count: o.intento ?? 1,
    parent: { type: 'subscription_details', subscription_details: { subscription: 'sub_1', metadata: { plan: o.plan ?? 'equipo', origen: 'precios' } } } } } });
}
export function eventoSuscripcion(o: { evento: string; tipo?: string; cancelar?: boolean; cliente?: string; terminada?: number; finPeriodo?: number }) {
  return JSON.stringify({ id: o.evento, object: 'event', type: o.tipo ?? 'customer.subscription.updated', data: { object: {
    id: 'sub_1', object: 'subscription', customer: o.cliente ?? 'cus_1', cancel_at_period_end: !!o.cancelar, cancel_at: null, status: o.terminada ? 'canceled' : 'active',
    ended_at: o.terminada ?? null, items: { data: [{ current_period_end: o.finPeriodo ?? Math.floor(Date.now() / 1000) + 365 * 86400 }] } } } });
}

export function eventoPago(o: { sesion?: string; evento?: string; email?: string; plan?: string; tipo?: string; pagado?: boolean; empresa?: string; ref?: string; cliente?: string; total?: number; iva?: number; descuento?: number } = {}) {
  return JSON.stringify({ id: o.evento ?? 'evt_1', object: 'event', type: o.tipo ?? 'checkout.session.completed', data: { object: {
    id: o.sesion ?? 'cs_1', object: 'checkout.session', payment_status: o.pagado === false ? 'unpaid' : 'paid', customer: o.cliente ?? 'cus_1', subscription: 'sub_1', amount_total: o.total ?? 24079, total_details: { amount_tax: o.iva ?? 4179, amount_discount: o.descuento ?? 0 },
    customer_details: { email: o.email ?? 'Gerencia@Taller.test', name: o.empresa ?? 'Taller Prueba, S. L.', tax_ids: [{ type: 'es_cif', value: 'B00000000' }] },
    metadata: { plan: o.plan ?? 'equipo', origen: 'precios', ...(o.ref && { ref: o.ref }) } } } });
}
