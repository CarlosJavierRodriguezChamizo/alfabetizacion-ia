import { conPerfil, ErrorPublico, exigirCurso, json, manejar } from '../src/lib/servidor/http.js';
import { enlacesVideo, rpc } from '../src/lib/servidor/db.js';
import { moduloPara, practicaParaAlumno, type Guardadas } from '../src/lib/servidor/curso.js';

/** Un módulo: vídeos, texto y prácticas. El curso es de pago: nunca se publica como página estática. */
export const GET = manejar('modulo', async (req) => {
  const p = await conPerfil(req, { licencia: true });
  const m = moduloPara(new URL(req.url).searchParams.get('slug') ?? '', p.itinerario);
  if (!m) throw new ErrorPublico(404, 'Ese módulo no existe.');
  exigirCurso(p, (m as { curso?: string }).curso ?? 'alfabetizacion');
  const [guardadas, enlaces] = await Promise.all([
    m.practicas ? rpc<Guardadas>('mis_practicas', { p_usuario: p.id, p_modulo: m.slug }) : {} as Guardadas,
    m.videos ? enlacesVideo(m.videos.map((v) => v.archivo)) : [],
  ]);
  return json({ ...m, practicas: m.practicas?.map((x) => practicaParaAlumno(x, guardadas[x.id])), videos: m.videos?.map(({ archivo: _, ...v }, i) => ({ ...v, url: enlaces[i] })) });
});
