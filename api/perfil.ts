import { z } from 'zod';
import { conPerfil, cuerpo, ErrorPublico, puedeCurso, json, manejar } from '../src/lib/servidor/http.js';
import { rpc } from '../src/lib/servidor/db.js';
import { indiceCursos, indicePara } from '../src/lib/servidor/curso.js';

export const GET = manejar('perfil', async (req) => {
  const { empresa, ...p } = await conPerfil(req);
  return json({ ...p, empresa: { razon_social: empresa.razon_social }, modulos: indicePara(p.itinerario), cursos: indiceCursos().filter((c) => puedeCurso({ ...p, empresa } as Parameters<typeof puedeCurso>[0], c.id)) });
});

export const POST = manejar('perfil', async (req) => {
  const p = await conPerfil(req);
  const { nombre } = await cuerpo(req, z.object({ nombre: z.string().trim().min(3).max(80) }));
  if (!(await rpc<boolean>('guardar_nombre', { p_usuario: p.id, p_nombre: nombre }))) throw new ErrorPublico(409, 'Tu nombre ya figura en un certificado. Si hay un error, escríbenos.');
  return json({ ok: true });
});
