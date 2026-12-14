import { conPerfil, ErrorPublico, manejar, pdf } from '../src/lib/servidor/http.js';
import { rpc } from '../src/lib/servidor/db.js';
import { pdfDossier, pdfKit, type Miembro } from '../src/lib/servidor/pdf.js';
import { TOTAL_MODULOS } from '../src/lib/servidor/curso.js';

export const GET = manejar('dossier', async (req) => {
  const { empresa: e } = await conPerfil(req, { admin: true });
  // El kit de gerencia va en esta misma función: sirve sin datos, aunque sale mejor con ellos.
  if (new URL(req.url).searchParams.get('pieza') === 'kit') return pdf(await pdfKit(e), 'kit-gerencia-alfabetizacion-ia.pdf');
  if (!e.onboarding.responsable) throw new ErrorPublico(409, 'Antes de generar el dossier, rellena los datos de la empresa.');
  return pdf(await pdfDossier({ ...e, totalModulos: TOTAL_MODULOS, equipo: await rpc<Miembro[]>('equipo', { p_empresa: e.id }) }), 'dossier-alfabetizacion-ia.pdf');
});
