import { z } from 'zod';
import { cuerpo, json, limitar, manejar } from '../src/lib/servidor/http.js';
import { rpc } from '../src/lib/servidor/db.js';

const Entrada = z.object({
  nombre: z.enum(['diagnostico_inicio', 'diagnostico_fin', 'precios_vista', 'checkout_inicio', 'reto_inicio', 'reto_fin', 'reto_resultado']),
  ruta: z.string().max(120).regex(/^\/[\w\-/]*$/),
  props: z.record(z.string().max(20), z.union([z.string().regex(/^[\w-]{1,30}$/), z.number()])).default({}),
});
export const POST = manejar('evento', async (req) => {
  const e = await cuerpo(req, Entrada);
  await limitar(req, 'evento', 60, 600);
  await rpc('anotar_evento', { p_nombre: e.nombre, p_ruta: e.ruta, p_props: e.props });
  return json({ ok: true });
});
