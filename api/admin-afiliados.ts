import { z } from 'zod';
import type Stripe from 'stripe';
import { conPerfil, cuerpo, ErrorPublico, json, manejar } from '../src/lib/servidor/http.js';
import { enlaceAcceso, rpc, sitio } from '../src/lib/servidor/db.js';
import { stripe as clienteStripe } from '../src/lib/servidor/stripe.js';
import { enviar } from '../src/lib/servidor/correo.js';
import { PLANES } from '../src/consts.js';
const CODIGO = /^[A-Z0-9-]{3,24}$/;

/** Un solo cupón para todos los afiliados: 10 % en el primer pago de los tres planes. */
const CUPON = 'afiliados-10';
async function asegurarCupon(stripe: Stripe) {
  try { return await stripe.coupons.retrieve(CUPON); } catch (e) { if ((e as { statusCode?: number }).statusCode !== 404) throw e; }
  const { data } = await stripe.prices.list({ lookup_keys: PLANES.map((p) => p.lookupKey), limit: 10 });
  const productos = [...new Set(data.map((p) => (typeof p.product === 'string' ? p.product : p.product.id)))];
  return stripe.coupons.create({ id: CUPON, name: 'Descuento de afiliado', percent_off: 10, duration: 'once', applies_to: { products: productos } });
}

const Entrada = z.discriminatedUnion('accion', [
  z.object({ accion: z.literal('aprobar'), id: z.string().uuid(), codigo: z.string().trim().toUpperCase().regex(CODIGO) }),
  z.object({ accion: z.enum(['rechazar', 'baja', 'pagado']), id: z.string().uuid() }),
]);

const soloPropietario = async (req: Request) => {
  const p = await conPerfil(req);
  if (p.rol !== 'owner') throw new ErrorPublico(403, 'Esta página es solo para el propietario.');
};

export const GET = manejar('admin-afiliados', async (req) => {
  await soloPropietario(req);
  return json(await rpc('admin_afiliados'));
});

export const POST = manejar('admin-afiliados', async (req) => {
  await soloPropietario(req);
  const d = await cuerpo(req, Entrada);
  if (d.accion === 'rechazar') return json({ ok: !!(await rpc('rechazar_afiliado', { p_id: d.id })) });
  if (d.accion === 'pagado') return json(await rpc('pagar_afiliado', { p_id: d.id }));
  const stripe = clienteStripe();
  if (d.accion === 'baja') {
    const promo = await rpc<string | null>('baja_afiliado', { p_id: d.id });
    if (promo) await stripe.promotionCodes.update(promo, { active: false });
    return json({ ok: promo !== null });
  }
  if (d.accion !== 'aprobar') throw new ErrorPublico(400, 'Acción desconocida.');
  const a = await rpc<{ estado: string; email: string; nombre: string } | null>('leer_afiliado', { p_id: d.id });
  if (a?.estado !== 'pendiente') throw new ErrorPublico(409, 'Esta solicitud ya no está pendiente.');
  if (!(await rpc<boolean>('codigo_afiliado_libre', { p_codigo: d.codigo, p_id: d.id }))) throw new ErrorPublico(409, 'Ese código ya lo tiene otro afiliado. Elige otro.');
  await asegurarCupon(stripe);
  let promo: Stripe.PromotionCode;
  try {
    promo = await stripe.promotionCodes.create({ promotion: { type: 'coupon', coupon: CUPON }, code: d.codigo, metadata: { afiliado: d.id } });
  } catch (e) {
    if ((e as { statusCode?: number }).statusCode === 400) throw new ErrorPublico(409, 'Stripe ya tiene un cupón con ese código. Elige otro.');
    throw e;
  }
  const { id: usuario, url } = await enlaceAcceso(a.email, '/afiliados/panel');
  const r = await rpc<{ codigo: string } | null>('aprobar_afiliado', { p: { id: d.id, codigo: d.codigo, usuario_id: usuario, promo_id: promo.id } });
  if (!r) { await stripe.promotionCodes.update(promo.id, { active: false }); throw new ErrorPublico(409, 'Esta solicitud ya no está pendiente.'); }
  await enviar({
    para: a.email, asunto: 'Ya eres afiliado de Alfabetización en IA', clave: `afiliado-alta-${d.id}`,
    parrafos: [
      `Hola, ${a.nombre}. Tu solicitud está aprobada y tu código es ${r.codigo}.`,
      `Quien lo use paga un 10 % menos el primer año en cualquiera de los tres planes, y tú cobras un 10 % de lo que pague sin IVA. Puede escribirlo en la página de pago o llegar por tu enlace, que lo aplica solo: ${sitio()}/?cupon=${r.codigo}`,
      'En tu panel ves cada venta y su comisión. Las comisiones se confirman a los 14 días de la compra (el plazo de garantía) y se pagan por transferencia una vez al mes, contra tu factura.',
      'El botón de abajo sirve una sola vez. Para volver a entrar, ve a alfabetizacionenia.com/afiliados/panel y pide otro enlace con este correo.',
    ],
    boton: { texto: 'Abrir mi panel', url },
  });
  return json({ ok: true, codigo: r.codigo });
});
