import { z } from 'zod';
import { conPerfil, cuerpo, json, limitar, manejar } from '../src/lib/servidor/http.js';
import { enlaceAcceso, rpc } from '../src/lib/servidor/db.js';
import { enviar } from '../src/lib/servidor/correo.js';
import { ITINERARIOS } from '../src/consts.js';

const Entrada = z.object({
  emails: z.array(z.string().trim().toLowerCase().email().max(200)).min(1).max(25),
  itinerario: z.enum(Object.keys(ITINERARIOS) as [string, ...string[]]),
});

/** Invita (o reenvía) hasta 25 correos por envío. Devuelve el estado de cada uno. */
export const POST = manejar('invitar', async (req) => {
  const p = await conPerfil(req, { admin: true, licencia: true });
  const d = await cuerpo(req, Entrada);
  await limitar(req, 'invitar', 40, 3600);
  const resultados: { email: string; estado: string }[] = [];
  for (const email of new Set(d.emails)) {
    try {
      const { id, url } = await enlaceAcceso(email);
      const estado = await rpc<string>('invitar', { p_empresa: p.empresa.id, p_usuario: id, p_email: email, p_itinerario: d.itinerario });
      if (estado === 'invitada' || estado === 'reenviada')
        await enviar({ para: email, asunto: `${p.empresa.razon_social} te invita al curso de IA`, boton: { texto: 'Empezar el curso', url },
          parrafos: [`${p.empresa.razon_social} te ha apuntado a un curso práctico sobre cómo usar la IA en tu trabajo.`, 'Se hace en una tarde o a ratos: el aula guarda por dónde vas. Al final hay un test de diez preguntas y un certificado a tu nombre.', 'El botón sirve una sola vez y caduca pronto. Después entra siempre en alfabetizacionenia.com/aula con este correo.'] });
      resultados.push({ email, estado });
    } catch (e) {
      console.error('[invitar]', e instanceof Error ? e.message : 'error');
      resultados.push({ email, estado: 'error' });
    }
  }
  return json({ resultados });
});
