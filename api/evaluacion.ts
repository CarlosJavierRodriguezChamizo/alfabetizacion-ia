import { z } from 'zod';
import { conPerfil, exigirCurso, cuerpo, ErrorPublico, json, manejar } from '../src/lib/servidor/http.js';
import { rpc } from '../src/lib/servidor/db.js';
import { corregir, elegirPreguntas, haTerminado, moduloPara, MODULOS_TITULOS, nuevoCodigo, paraAlumno, type PreguntaServida } from '../src/lib/servidor/curso.js';
import { HORAS_CURSO, VERSION_CURSO } from '../src/consts.js';

const puede = async (req: Request) => {
  const p = await conPerfil(req, { licencia: true });
  exigirCurso(p, 'alfabetizacion');
  if (!haTerminado(p.completados)) throw new ErrorPublico(409, 'Antes de la evaluación tienes que completar todos los módulos.');
  if (!p.nombre) throw new ErrorPublico(409, 'Dinos tu nombre y apellidos: es lo que saldrá en el certificado.');
  return p;
};

export const GET = manejar('evaluacion', async (req) => {
  const p = await puede(req);
  const previas = (await rpc<PreguntaServida[] | null>('ultimas_preguntas', { p_usuario: p.id })) ?? [];
  const preguntas = elegirPreguntas(previas.map((x) => x.id));
  const id = await rpc<string>('abrir_evaluacion', { p_usuario: p.id, p_preguntas: preguntas });
  return json({ id, preguntas: paraAlumno(preguntas) });
});

export const POST = manejar('evaluacion', async (req) => {
  const p = await puede(req);
  const d = await cuerpo(req, z.object({ id: z.string().uuid(), respuestas: z.record(z.string(), z.number().int().min(0).max(3)) }));
  const servidas = await rpc<PreguntaServida[] | null>('leer_evaluacion', { p_id: d.id, p_usuario: p.id });
  if (!servidas) throw new ErrorPublico(409, 'Este intento ya está corregido. Empieza uno nuevo.');
  const r = corregir(servidas, d.respuestas);
  const cierre = await rpc<{ codigo: string | null } | null>('cerrar_evaluacion', { p: {
    id: d.id, usuario: p.id, nota: r.nota, aprobado: r.aprobado, codigo: nuevoCodigo(), horas: HORAS_CURSO, version: VERSION_CURSO, contenidos: MODULOS_TITULOS(p.itinerario) } });
  if (!cierre) throw new ErrorPublico(409, 'Este intento ya está corregido. Empieza uno nuevo.');
  return json({ nota: r.nota, aprobado: r.aprobado, codigo: cierre.codigo,
    detalle: r.detalle.map((x) => ({ id: x.id, acierto: x.acierto, porque: x.porque, modulo: x.modulo && { slug: x.modulo, titulo: moduloPara(x.modulo, p.itinerario)!.titulo } })) });
});
