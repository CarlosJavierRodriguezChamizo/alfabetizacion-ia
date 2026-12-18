import { z } from 'zod';
import { cuerpo, json, limitar, manejar } from '../src/lib/servidor/http.js';
import { rpc } from '../src/lib/servidor/db.js';
import { enviar } from '../src/lib/servidor/correo.js';
import { CASOS, calcularReto } from '../src/lib/reto.js';
import { enlacesCompartir } from '../src/lib/compartir.js';

import { SITE } from '../src/consts.js';

const verdad = z.enum(['real', 'falso']);
const respuestas = z.object(Object.fromEntries(CASOS.map((c) => [c.id, verdad]))).strict();
const Entrada = z.object({ respuestas, email: z.string().trim().email().max(200), comercial: z.boolean().default(false), web: z.string().optional() });

/** Reto «¿Real o falso?»: guarda el lead (origen «reto») y le manda su resultado. Los puntos se
 *  recalculan aquí con las respuestas, no se aceptan del navegador. */
export const POST = manejar('reto', async (req) => {
  const d = await cuerpo(req, Entrada);
  if (d.web) return json({ ok: true }); // campo trampa
  await limitar(req, 'reto', 5, 3600);
  const r = calcularReto(d.respuestas as Record<string, 'real' | 'falso'>);
  await rpc('guardar_lead', { p_email: d.email, p_origen: 'reto', p_consentimiento: d.comercial, p_diagnostico: { reto: { puntos: r.puntos, nivel: r.nivel, fallos: r.fallos } } });
  await enviar({
    para: d.email, asunto: `Tu resultado del reto: ${r.puntos} de ${r.total}`,
    imagen: { url: `${SITE}/reto/correo/resultado-${r.puntos}.jpg`, alt: `Has acertado ${r.puntos} de ${r.total}`, ancho: 512, alto: 320 },
    parrafos: [
      `Has acertado ${r.puntos} de ${r.total}. ${r.titular}.`, r.resumen,
      'La regla que funciona: ningún pago, cambio de cuenta o contraseña se da por un mensaje, un audio o una videollamada. Se corta con educación y se comprueba por otro canal, llamando al número de siempre.',
      'En el curso «Ciberseguridad básica para tu empresa» tu equipo aprende a reconocer estos engaños y a pararlos, con casos reales y prácticas. Va incluido en el Plan Equipo, para hasta 10 personas.',
    ],
    boton: { texto: 'Ver el Plan Equipo', url: `${SITE}/precios` },
    compartir: {
      titulo: '¿Lo harían mejor tus compañeros?',
      texto: 'Reta a tu equipo: les llega tu puntuación y el reto, sin tu correo ni tus respuestas.',
      enlaces: enlacesCompartir(SITE, r.puntos, r.total, 'correo').map((e) => ({ nombre: e.nombre, url: e.href, icono: `${SITE}/reto/compartir/iconos/${e.id}.png` })),
    },
  });
  return json({ ok: true });
});
