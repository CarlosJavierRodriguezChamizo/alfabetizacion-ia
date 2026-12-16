import { z } from 'zod';
import { conPerfil, cuerpo, json, manejar } from '../src/lib/servidor/http.js';
import { rpc } from '../src/lib/servidor/db.js';
import { TOTAL_MODULOS } from '../src/lib/servidor/curso.js';

const texto = (max: number) => z.string().trim().min(2).max(max);
export const Onboarding = z.object({
  sector: texto(80), responsable: texto(80),
  herramientas: z.array(z.object({ nombre: texto(60), uso: texto(160), datos: z.boolean() })).min(1).max(20),
});

export const GET = manejar('empresa', async (req) => {
  const p = await conPerfil(req, { admin: true });
  return json({ razon_social: p.empresa.razon_social, cif: p.empresa.cif, sector: p.empresa.sector, onboarding: p.empresa.onboarding, licencia: p.licencia, renovacion: p.empresa.renovacion ?? null,
    total_modulos: TOTAL_MODULOS, equipo: await rpc('equipo', { p_empresa: p.empresa.id }) });
});

export const POST = manejar('empresa', async (req) => {
  const p = await conPerfil(req, { admin: true });
  const { sector, ...datos } = await cuerpo(req, Onboarding);
  await rpc('guardar_onboarding', { p_empresa: p.empresa.id, p_sector: sector, p_datos: { ...datos, datos_personales: datos.herramientas.some((h) => h.datos) } });
  return json({ ok: true });
});
