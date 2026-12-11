import type Stripe from 'stripe';
import { stripe } from '../src/lib/servidor/stripe.js';
import { env, json } from '../src/lib/servidor/http.js';
import { enlaceAcceso, rpc } from '../src/lib/servidor/db.js';
import { enviar } from '../src/lib/servidor/correo.js';
import { planPorId, VIGENCIA_MESES } from '../src/consts.js';

/** Única vía de alta de un pedido. Repetir un evento no duplica nada; si algo falla a medias,
 *  devuelve 500 y el reintento de Stripe retoma donde se quedó. */
export async function POST(req: Request): Promise<Response> {
  let evento: Stripe.Event;
  try {
    evento = stripe().webhooks.constructEvent(await req.text(), req.headers.get('stripe-signature') ?? '', env('STRIPE_WEBHOOK_SECRET'));
  } catch {
    return json({ error: 'Firma no válida' }, 400);
  }
  if (evento.type !== 'checkout.session.completed' && evento.type !== 'checkout.session.async_payment_succeeded') return json({ ok: true });
  const s = evento.data.object as Stripe.Checkout.Session;
  if (s.payment_status === 'unpaid') return json({ ok: true }); // transferencia pendiente: llegará async_payment_succeeded
  const plan = planPorId(s.metadata?.plan ?? '');
  const email = s.customer_details?.email?.toLowerCase();
  if (!plan || !email) return json({ ok: true }); // cobro de Stripe ajeno a los planes

  try {
    const c = s.customer_details!;
    const r = await rpc<{ nuevo: boolean; pedido_id: string; empresa_id: string; bienvenida_enviada: boolean }>('registrar_pago', { p: {
      session_id: s.id, event_id: evento.id, email, plan: plan.id, plazas: plan.plazas, meses: VIGENCIA_MESES,
      razon_social: (c as { business_name?: string | null }).business_name || c.name || email, cif: c.tax_ids?.[0]?.value ?? null,
      customer_id: typeof s.customer === 'string' ? s.customer : s.customer?.id ?? null,
      importe_cent: (s.amount_total ?? 0) - (s.total_details?.amount_tax ?? 0), iva_cent: s.total_details?.amount_tax ?? 0,
      ref: s.metadata?.ref ?? null, origen: s.metadata?.origen ?? null,
    } });
    if (r.bienvenida_enviada) return json({ ok: true, repetido: true });

    const { id, url } = await enlaceAcceso(email);
    const vinculado = await rpc<boolean>('vincular_admin', { p_usuario: id, p_email: email, p_nombre: null, p_empresa: r.empresa_id });
    if (vinculado) {
      await enviar({
        para: email, asunto: `Tu ${plan.nombre} ya está activo`, clave: `bienvenida-${r.pedido_id}`,
        parrafos: [
          `Gracias por la compra. Ya tienes ${plan.plazas} plazas, válidas durante ${VIGENCIA_MESES} meses.`,
          'Entra en el aula, cuéntanos qué herramientas de IA usáis (son cinco minutos y con eso se rellena vuestro dossier) e invita a tu equipo.',
          'El botón sirve una sola vez y caduca pronto. Si llegas tarde, entra en alfabetizacionenia.com/aula con este mismo correo y te mandamos otro.',
          'La factura te llega aparte, desde Stripe.',
        ],
        boton: { texto: 'Entrar en el aula', url },
      });
    } else {
      // El comprador ya es alumno de otra empresa: no se le mueve de una a otra sin que alguien lo mire.
      await enviar({ para: env('ALERT_EMAIL'), asunto: 'Pedido que necesita tu atención', clave: `conflicto-${r.pedido_id}`,
        parrafos: ['Ha entrado un pago de alguien que ya es alumno de otra empresa. El pedido y la licencia están creados, pero sin administrador.', `Pedido: ${r.pedido_id}`] });
    }
    await rpc('marcar_bienvenida', { p_pedido: r.pedido_id });
    return json({ ok: true });
  } catch (e) {
    console.error('[stripe-webhook]', evento.id, e instanceof Error ? e.message : 'error');
    return json({ error: 'Reintentar' }, 500);
  }
}
