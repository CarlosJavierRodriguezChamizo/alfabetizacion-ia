import { z } from 'zod';
import { conPerfil, cuerpo, ErrorPublico, exigirCurso, json, manejar } from '../src/lib/servidor/http.js';
import { rpc } from '../src/lib/servidor/db.js';
import { cursoDeModulo, moduloPara, practicasPara, type Guardadas } from '../src/lib/servidor/curso.js';

export const POST = manejar('progreso', async (req) => {
  const p = await conPerfil(req, { licencia: true });
  const { modulo } = await cuerpo(req, z.object({ modulo: z.string().max(80) }));
  if (!moduloPara(modulo, p.itinerario)) throw new ErrorPublico(404, 'Ese módulo no existe.');
  exigirCurso(p, cursoDeModulo(modulo));
  const practicas = practicasPara(modulo, p.itinerario);
  if (practicas.length) {
    const hechas = await rpc<Guardadas>('mis_practicas', { p_usuario: p.id, p_modulo: modulo });
    if (practicas.some((x) => !hechas[x.id]?.enviada)) throw new ErrorPublico(409, 'Te falta alguna práctica por enviar.');
  }
  await rpc('completar_modulo', { p_usuario: p.id, p_modulo: modulo });
  return json({ ok: true });
});
