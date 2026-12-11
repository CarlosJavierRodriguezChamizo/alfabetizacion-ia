import { conPerfil, ErrorPublico, json, manejar } from '../src/lib/servidor/http.js';
import { moduloPara } from '../src/lib/servidor/curso.js';

/** Texto de un módulo. El curso es de pago: nunca se publica como página estática. */
export const GET = manejar('modulo', async (req) => {
  const p = await conPerfil(req, { licencia: true });
  const m = moduloPara(new URL(req.url).searchParams.get('slug') ?? '', p.itinerario);
  if (!m) throw new ErrorPublico(404, 'Ese módulo no existe.');
  return json(m);
});
