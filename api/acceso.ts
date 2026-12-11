import { z } from 'zod';
import { cuerpo, json, limitar, manejar } from '../src/lib/servidor/http.js';
import { enlaceAcceso, rpc } from '../src/lib/servidor/db.js';
import { enviar } from '../src/lib/servidor/correo.js';

const Entrada = z.object({ email: z.string().trim().toLowerCase().email().max(200), web: z.string().optional() });

/** Pide un enlace para entrar. Responde igual exista o no el correo, para no revelar quién es cliente. */
export const POST = manejar('acceso', async (req) => {
  const { email, web } = await cuerpo(req, Entrada);
  if (web) return json({ ok: true });
  await limitar(req, 'acceso', 8, 900);
  if (await rpc<boolean>('existe_usuario', { p_email: email })) {
    const { url } = await enlaceAcceso(email);
    await enviar({ para: email, asunto: 'Tu enlace para entrar en el aula', parrafos: ['Pulsa el botón para entrar. Sirve una sola vez y caduca pronto.', 'Si no lo has pedido tú, no tienes que hacer nada.'], boton: { texto: 'Entrar en el aula', url } });
  }
  return json({ ok: true });
});
