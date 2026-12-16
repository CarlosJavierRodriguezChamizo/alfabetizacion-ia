import { z } from 'zod';
import { stripe as clienteStripe } from '../src/lib/servidor/stripe.js';
import { cuerpo, ErrorPublico, json, limitar, manejar } from '../src/lib/servidor/http.js';
import { sitio } from '../src/lib/servidor/db.js';
import { COBRO_SUSCRIPCION, MARCA, PLANES, planPorId } from '../src/consts.js';

const Entrada = z.object({
  plan: z.enum(PLANES.map((p) => p.id) as [string, ...string[]]),
  origen: z.string().regex(/^[a-z0-9-]{1,40}$/).default('web'),
  cupon: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{3,24}$/).optional().catch(undefined),
});

export const POST = manejar('checkout', async (req) => {
  const { plan: id, origen, cupon } = await cuerpo(req, Entrada);
  await limitar(req, 'checkout', 20, 3600);
  const plan = planPorId(id)!;
  const stripe = clienteStripe();
  const { data: [precio] } = await stripe.prices.list({ lookup_keys: [plan.lookupKey], active: true, limit: 1 });
  if (!precio) throw new ErrorPublico(503, 'Este plan no se puede comprar ahora mismo. Escríbenos y lo resolvemos.');
  const iva = process.env.STRIPE_TAX_RATE_ID;
  // Cupón de afiliado traído por su enlace: se aplica solo. Si no existe o está desactivado, se compra sin él.
  const promo = cupon ? (await stripe.promotionCodes.list({ code: cupon, active: true, limit: 1 })).data[0] : undefined;
  const metadata = { plan: plan.id, origen, ...(promo && { ref: promo.code }) };
  const s = await stripe.checkout.sessions.create({
    mode: COBRO_SUSCRIPCION ? 'subscription' : 'payment',
    locale: 'es',
    line_items: [{ price: precio.id, quantity: 1, ...(iva && { tax_rates: [iva] }) }],
    // La cuenta de Stripe es del propietario como autónomo: el pago se presenta con el nombre del negocio.
    branding_settings: { display_name: MARCA },
    ...(!iva && { automatic_tax: { enabled: true } }),
    tax_id_collection: { enabled: true, required: 'if_supported' },
    billing_address_collection: 'required',
    ...(promo ? { discounts: [{ promotion_code: promo.id }] } : { allow_promotion_codes: true }),
    ...(COBRO_SUSCRIPCION
      ? { subscription_data: { metadata } }
      : { customer_creation: 'always' as const, invoice_creation: { enabled: true, invoice_data: { metadata } } }),
    metadata,
    success_url: `${sitio()}/gracias?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${sitio()}/precios`,
  });
  return json({ url: s.url });
});
