import { stripe } from '../src/lib/servidor/stripe.js';
import { conPerfil, ErrorPublico, json, manejar } from '../src/lib/servidor/http.js';
import { sitio } from '../src/lib/servidor/db.js';

export const POST = manejar('portal', async (req) => {
  const p = await conPerfil(req, { admin: true });
  if (!p.empresa.stripe_customer_id) throw new ErrorPublico(404, 'Todavía no hay facturas para tu empresa.');
  const s = await stripe().billingPortal.sessions.create({ customer: p.empresa.stripe_customer_id, return_url: `${sitio()}/aula/empresa` });
  return json({ url: s.url });
});
