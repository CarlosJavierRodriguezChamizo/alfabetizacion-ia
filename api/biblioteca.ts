import { conPerfil, exigirCurso, json, manejar } from '../src/lib/servidor/http.js';
import { BIBLIOTECA } from '../src/generado/curso.js';

export const GET = manejar('biblioteca', async (req) => {
  const p = await conPerfil(req, { licencia: true });
  exigirCurso(p, 'alfabetizacion');
  return json({ puesto: p.itinerario, peticiones: BIBLIOTECA });
});
