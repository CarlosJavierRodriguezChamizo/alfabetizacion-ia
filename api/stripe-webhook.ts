import type Stripe from 'stripe';
import { stripe } from '../src/lib/servidor/stripe.js';
import { env, json } from '../src/lib/servidor/http.js';
import { enlaceAcceso, rpc, sitio } from '../src/lib/servidor/db.js';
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
  try {
    switch (evento.type) {
      case 'checkout.session.completed': case 'checkout.session.async_payment_succeeded':
        return await alta(evento, evento.data.object as Stripe.Checkout.Session);
      case 'invoice.paid': return await renovacion(evento, evento.data.object as Stripe.Invoice);
      case 'invoice.payment_failed': return await impago(evento.data.object as Stripe.Invoice);
      case 'charge.refunded': {
        // Devolución completa (garantía): la comisión del afiliado, si la había y no se ha pagado, se anula.
        const c = evento.data.object as Stripe.Charge;
        if (c.refunded && c.customer) await rpc('anular_comision', { p: { customer_id: idDe(c.customer) } });
        return json({ ok: true });
      }
      case 'customer.subscription.updated': case 'customer.subscription.deleted': {
        const sub = evento.data.object as Stripe.Subscription;
        const cancelada = evento.type === 'customer.subscription.deleted' || sub.cancel_at_period_end || !!sub.cancel_at;
        await rpc('estado_suscripcion', { p: { customer_id: idDe(sub.customer), subscription_id: sub.id, renovacion: cancelada ? 'cancelada' : 'automatica' } });
        // Terminada antes de fin de periodo (devolución y cancelación inmediata): el acceso acaba ya.
        const finPeriodo = (sub as { current_period_end?: number }).current_period_end ?? sub.items?.data?.[0]?.current_period_end;
        if (evento.type === 'customer.subscription.deleted' && sub.ended_at && finPeriodo && sub.ended_at < finPeriodo - 86400)
          await rpc('cortar_licencia', { p: { customer_id: idDe(sub.customer), hasta: sub.ended_at } });
        return json({ ok: true });
      }
      default: return json({ ok: true });
    }
  } catch (e) {
    console.error('[stripe-webhook]', evento.id, e instanceof Error ? e.message : 'error');
    return json({ error: 'Reintentar' }, 500);
  }
}

const idDe = (x: string | { id: string } | null | undefined) => (typeof x === 'string' ? x : x?.id ?? null);

/** Primera compra: crea pedido, licencia y empresa, y da acceso a quien paga. */
async function alta(evento: Stripe.Event, s: Stripe.Checkout.Session): Promise<Response> {
  if (s.payment_status === 'unpaid') return json({ ok: true }); // transferencia pendiente: llegará async_payment_succeeded
  const plan = planPorId(s.metadata?.plan ?? '');
  const email = s.customer_details?.email?.toLowerCase();
  if (!plan || !email) return json({ ok: true }); // cobro de Stripe ajeno a los planes

  const c = s.customer_details!;
  // El cupón llega en metadata si vino por el enlace del afiliado; si lo tecleó en la pasarela, se busca en la sesión.
  let ref = s.metadata?.ref ?? null;
  if (!ref && (s.total_details?.amount_discount ?? 0) > 0) {
    const completa = await stripe().checkout.sessions.retrieve(s.id, { expand: ['discounts.promotion_code'] });
    const pc = completa.discounts?.find((d) => d.promotion_code)?.promotion_code;
    ref = (pc && typeof pc === 'object' ? pc.code : null) ?? null;
  }
  const r = await rpc<{ nuevo: boolean; pedido_id: string; empresa_id: string; bienvenida_enviada: boolean }>('registrar_pago', { p: {
    session_id: s.id, event_id: evento.id, email, plan: plan.id, plazas: plan.plazas, meses: VIGENCIA_MESES,
    razon_social: (c as { business_name?: string | null }).business_name || c.name || email, cif: c.tax_ids?.[0]?.value ?? null,
    customer_id: typeof s.customer === 'string' ? s.customer : s.customer?.id ?? null,
    importe_cent: (s.amount_total ?? 0) - (s.total_details?.amount_tax ?? 0), iva_cent: s.total_details?.amount_tax ?? 0,
    ref, origen: s.metadata?.origen ?? null,
  } });
  if (s.subscription) await rpc('estado_suscripcion', { p: { customer_id: idDe(s.customer), subscription_id: idDe(s.subscription), renovacion: 'automatica' } });
  if (r.bienvenida_enviada) return json({ ok: true, repetido: true });

  const { id, url } = await enlaceAcceso(email);
  const vinculado = await rpc<boolean>('vincular_admin', { p_usuario: id, p_email: email, p_nombre: null, p_empresa: r.empresa_id });
  if (vinculado) {
    await enviar({
      para: email, asunto: `Tu ${plan.nombre} ya está activo`, clave: `bienvenida-${r.pedido_id}`,
      parrafos: [
        `Gracias por la compra. Ya tienes ${plan.plazas} plazas durante ${VIGENCIA_MESES} meses. Se renueva sola cada año; te avisamos antes del cobro y puedes cancelarla cuando quieras desde el panel de tu empresa.`,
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
}

// El endpoint de Stripe usa la versión de API 2020-08-27: ahí los datos de la suscripción van en
// invoice.subscription_details; en las versiones nuevas, en invoice.parent.subscription_details. Se aceptan las dos.
const planDeFactura = (f: Stripe.Invoice) => planPorId(
  f.parent?.subscription_details?.metadata?.plan ?? (f as { subscription_details?: { metadata?: Record<string, string> } }).subscription_details?.metadata?.plan ?? '');

/** Cobro de cada año: alarga la licencia. La primera factura de la suscripción ya la ha dado de alta el checkout. */
async function renovacion(evento: Stripe.Event, f: Stripe.Invoice): Promise<Response> {
  if (f.billing_reason !== 'subscription_cycle') return json({ ok: true });
  const plan = planDeFactura(f);
  if (!plan) return json({ ok: true });
  const sinIva = f.total_excluding_tax ?? f.total;
  const r = await rpc<{ nuevo: boolean; empresa_id: string | null }>('renovar_suscripcion', { p: {
    invoice_id: f.id, event_id: evento.id, customer_id: idDe(f.customer), plan: plan.id, plazas: plan.plazas, meses: VIGENCIA_MESES,
    importe_cent: sinIva, iva_cent: f.total - sinIva,
  } });
  if (!r.empresa_id) {
    await enviar({ para: env('ALERT_EMAIL'), asunto: 'Renovación cobrada sin empresa', clave: `renovacion-huerfana-${f.id}`,
      parrafos: ['Stripe ha cobrado una renovación de un cliente que no está enlazado con ninguna empresa del aula. Mira la factura en Stripe.', `Factura: ${f.id}`] });
  } else if (r.nuevo && f.customer_email) {
    await enviar({ para: f.customer_email.toLowerCase(), asunto: `Tu ${plan.nombre} se ha renovado`, clave: `renovado-${f.id}`,
      parrafos: [`Hemos cobrado un año más del ${plan.nombre}: ${plan.plazas} plazas durante ${VIGENCIA_MESES} meses. Tu equipo sigue con el mismo acceso y el curso actualizado.`,
        'La factura te llega aparte, desde Stripe. Desde el panel de tu empresa puedes verla o cancelar la próxima renovación.'],
      boton: { texto: 'Ir al panel de la empresa', url: `${sitio()}/aula/empresa` } });
  }
  return json({ ok: true });
}

/** Si falla el cobro de una renovación, Stripe reintenta y avisa al cliente; aquí se avisa al propietario. */
async function impago(f: Stripe.Invoice): Promise<Response> {
  if (f.billing_reason !== 'subscription_cycle') return json({ ok: true });
  await enviar({ para: env('ALERT_EMAIL'), asunto: 'Ha fallado el cobro de una renovación', clave: `impago-${f.id}-${f.attempt_count}`,
    parrafos: ['Stripe no ha podido cobrar una renovación y lo volverá a intentar. Si al final no cobra, la licencia caduca en su fecha y el aula se cierra sola.', `Factura: ${f.id}`] });
  return json({ ok: true });
}
