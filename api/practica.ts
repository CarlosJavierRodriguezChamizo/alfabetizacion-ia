import { z } from 'zod';
import { conPerfil, cuerpo, ErrorPublico, exigirCurso, json, manejar } from '../src/lib/servidor/http.js';
import { rpc } from '../src/lib/servidor/db.js';
import { cursoDeModulo, practicaParaAlumno, practicasPara } from '../src/lib/servidor/curso.js';

const Envio = z.object({
  modulo: z.string().max(80), practica: z.string().max(80), enviar: z.boolean(),
  respuestas: z.record(z.string().max(60), z.union([z.string().max(1500), z.number().int().min(0).max(20), z.array(z.number().int().min(0).max(20)).max(20)])),
});

/** Guarda una práctica a medias o la envía. Al enviarla se devuelve la solución comentada. */
export const POST = manejar('practica', async (req) => {
  const p = await conPerfil(req, { licencia: true });
  const { modulo, practica, enviar, respuestas } = await cuerpo(req, Envio);
  exigirCurso(p, cursoDeModulo(modulo));
  const pr = practicasPara(modulo, p.itinerario).find((x) => x.id === practica);
  if (!pr) throw new ErrorPublico(404, 'Esa práctica no existe.');
  // Solo se guarda lo que la práctica pregunta
  const claves = pr.pasos.flatMap((s) => s.partes?.map((x) => `${s.id}-${x.id}`) ?? [s.id]);
  const limpias = Object.fromEntries(claves.filter((c) => respuestas[c] !== undefined).map((c) => [c, respuestas[c]]));
  if (enviar && claves.some((c) => { const r = limpias[c]; return r === undefined || (typeof r === 'string' && r.trim().length < 3) || (Array.isArray(r) && !r.length); }))
    throw new ErrorPublico(400, 'Te falta contestar algún paso.');
  await rpc('guardar_practica', { p_usuario: p.id, p_modulo: modulo, p_practica: practica, p_respuestas: limpias, p_enviar: enviar });
  return json(enviar ? practicaParaAlumno(pr, { respuestas: limpias, enviada: true }) : { ok: true });
});
