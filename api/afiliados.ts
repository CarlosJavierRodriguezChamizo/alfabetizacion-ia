import { z } from 'zod';
import { cuerpo, env, ErrorPublico, json, limitar, manejar } from '../src/lib/servidor/http.js';
import { enlaceAcceso, rpc, sesion } from '../src/lib/servidor/db.js';
import { enviar } from '../src/lib/servidor/correo.js';

const texto = (min: number, max: number) => z.string().trim().min(min).max(max);
const CODIGO = /^[A-Z0-9-]{3,24}$/;
const Solicitud = z.object({
  accion: z.literal('solicitud'), nombre: texto(2, 120), email: z.string().trim().toLowerCase().email().max(200),
  actividad: texto(2, 200), web: z.string().trim().max(300).optional().default(''), mensaje: z.string().trim().max(1500).optional().default(''),
  codigo: z.string().trim().toUpperCase().regex(CODIGO), acepto: z.literal(true), trampa: z.string().optional(),
});
const Acceso = z.object({ accion: z.literal('acceso'), email: z.string().trim().toLowerCase().email().max(200), web: z.string().optional() });

export const POST = manejar('afiliados', async (req) => {
  const d = await cuerpo(req, z.discriminatedUnion('accion', [Solicitud, Acceso]));
  if (d.accion === 'acceso') {
    if (d.web) return json({ ok: true });
    await limitar(req, 'acceso-afiliado', 8, 900);
    // Responde igual sea o no afiliado, para no revelar quién lo es.
    if (await rpc<boolean>('existe_afiliado', { p_email: d.email })) {
      const { url } = await enlaceAcceso(d.email, '/afiliados/panel');
      await enviar({ para: d.email, asunto: 'Tu enlace al panel de afiliado', parrafos: ['Pulsa el botón para abrir tu panel. Sirve una sola vez y caduca pronto.', 'Si no lo has pedido tú, no tienes que hacer nada.'], boton: { texto: 'Abrir mi panel', url } });
    }
    return json({ ok: true });
  }
  if (d.trampa) return json({ ok: true });
  await limitar(req, 'afiliado-solicitud', 4, 3600);
  const r = await rpc<'ok' | 'existe'>('solicitar_afiliado', { p: { nombre: d.nombre, email: d.email, actividad: d.actividad, web: d.web, mensaje: d.mensaje, codigo: d.codigo } });
  if (r === 'existe') throw new ErrorPublico(409, 'Ya hay una solicitud o un afiliado con ese correo. Si no te llega nada, escríbenos.');
  await enviar({ para: env('ALERT_EMAIL'), asunto: 'Nueva solicitud de afiliado',
    parrafos: ['Alguien ha pedido entrar en el programa de afiliados. Revísala y apruébala o recházala desde tu panel.'],
    boton: { texto: 'Ver solicitudes', url: 'https://alfabetizacionenia.com/aula/afiliados' } });
  return json({ ok: true });
});

/** Panel del afiliado: sus ventas, sin datos de personas. */
export const GET = manejar('afiliados', async (req) => {
  const token = req.headers.get('authorization')?.replace(/^Bearer /, '');
  const id = token ? await sesion(token) : null;
  if (!id) throw new ErrorPublico(401, 'Tu sesión ha caducado. Vuelve a entrar con tu correo.');
  const p = await rpc<unknown>('panel_afiliado', { p_usuario: id });
  if (!p) throw new ErrorPublico(403, 'Este correo no tiene un panel de afiliado activo.');
  return json(p);
});
