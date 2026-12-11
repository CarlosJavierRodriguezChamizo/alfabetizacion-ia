import { z } from 'zod';
import { conPerfil, cuerpo, ErrorPublico, json, manejar } from '../src/lib/servidor/http.js';
import { rpc } from '../src/lib/servidor/db.js';
import { moduloPara } from '../src/lib/servidor/curso.js';

export const POST = manejar('progreso', async (req) => {
  const p = await conPerfil(req, { licencia: true });
  const { modulo } = await cuerpo(req, z.object({ modulo: z.string().max(80) }));
  if (!moduloPara(modulo, p.itinerario)) throw new ErrorPublico(404, 'Ese módulo no existe.');
  await rpc('completar_modulo', { p_usuario: p.id, p_modulo: modulo });
  return json({ ok: true });
});
