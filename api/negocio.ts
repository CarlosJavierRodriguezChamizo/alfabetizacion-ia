import { createHash, timingSafeEqual } from 'node:crypto';
import { env, ErrorPublico, json, manejar } from '../src/lib/servidor/http.js';
import { rpc } from '../src/lib/servidor/db.js';

const h = (s: string) => createHash('sha256').update(s).digest();
/** Cifras agregadas para el analista. Sin datos personales. */
export const GET = manejar('negocio', async (req) => {
  if (!timingSafeEqual(h(req.headers.get('authorization') ?? ''), h(`Bearer ${env('NEGOCIO_READ_TOKEN')}`))) throw new ErrorPublico(401, 'No autorizado');
  return json(await rpc('cifras_negocio'));
});
