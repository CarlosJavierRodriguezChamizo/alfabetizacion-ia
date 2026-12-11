import { conPerfil, ErrorPublico, json, limitar, manejar, pdf } from '../src/lib/servidor/http.js';
import { rpc } from '../src/lib/servidor/db.js';
import { pdfCertificado, type Certificado } from '../src/lib/servidor/pdf.js';

type Fila = Certificado & { usuario_id: string; empresa_id: string };

/** ?codigo=…            → PDF (la persona titular o quien administra su empresa)
 *  ?codigo=…&verificar=1 → datos públicos para /certificado/[codigo] */
export const GET = manejar('certificado', async (req) => {
  const q = new URL(req.url).searchParams;
  const codigo = (q.get('codigo') ?? '').toUpperCase();
  const noExiste = new ErrorPublico(404, 'No hay ningún certificado con ese código. Comprueba que lo has escrito entero.');
  const leer = async () => (/^ALF-[0-9A-Z]{5}-[0-9A-Z]{5}$/.test(codigo) ? await rpc<Fila | null>('leer_certificado', { p_codigo: codigo }) : null);
  if (q.has('verificar')) {
    await limitar(req, 'verificar', 30, 600);
    const c = await leer();
    if (!c) throw noExiste;
    return json({ codigo: c.codigo, nombre: c.nombre, empresa: c.empresa_nombre, fecha: c.fecha, horas: Number(c.horas), contenidos: c.contenidos });
  }
  const p = await conPerfil(req);
  const c = await leer();
  if (!c || !(c.usuario_id === p.id || (p.rol === 'admin_empresa' && c.empresa_id === p.empresa.id) || p.rol === 'owner')) throw noExiste;
  return pdf(await pdfCertificado(c), `certificado-${c.codigo}.pdf`);
});
