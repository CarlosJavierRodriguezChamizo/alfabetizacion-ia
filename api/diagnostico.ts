import { z } from 'zod';
import { cuerpo, json, limitar, manejar } from '../src/lib/servidor/http.js';
import { rpc } from '../src/lib/servidor/db.js';
import { enviar } from '../src/lib/servidor/correo.js';
import { pdfInforme } from '../src/lib/servidor/pdf.js';
import { calcular, PREGUNTAS } from '../src/lib/diagnostico.js';

const respuestas = z.object(Object.fromEntries(PREGUNTAS.map((p) => {
  const opcion = z.enum(p.opciones.map((o) => o.v) as [string, ...string[]]);
  return [p.id, p.varias ? z.array(opcion).min(1).max(p.opciones.length) : opcion];
}))).strict();
const Entrada = z.object({ respuestas, email: z.string().trim().email().max(200), comercial: z.boolean().default(false), web: z.string().optional() });

/** Solo se llama si la persona deja su correo. El resultado en pantalla no pasa por aquí. */
export const POST = manejar('diagnostico', async (req) => {
  const d = await cuerpo(req, Entrada);
  if (d.web) return json({ ok: true }); // campo trampa
  await limitar(req, 'diagnostico', 5, 3600);
  const r = calcular(d.respuestas as Record<string, string | string[]>);
  await rpc('guardar_lead', { p_email: d.email, p_origen: 'diagnostico', p_consentimiento: d.comercial, p_diagnostico: { respuestas: d.respuestas, nivel: r.nivel, plan: r.plan } });
  await enviar({
    para: d.email, asunto: 'Tu diagnóstico de uso de IA',
    parrafos: [`${r.titular}. ${r.resumen}`, 'Tienes el informe completo en el PDF adjunto, con lo que falta por orden de importancia y qué hacer en cada caso.'],
    boton: { texto: 'Ver los planes', url: 'https://alfabetizacionenia.com/precios' }, adjunto: { nombre: 'diagnostico-ia.pdf', bytes: await pdfInforme(r) },
  });
  return json({ ok: true });
});
