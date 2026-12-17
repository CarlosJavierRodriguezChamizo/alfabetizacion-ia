import { createHash } from 'node:crypto';
import type { ZodTypeAny, infer as Inferir } from 'zod';
import { rpc, sesion } from './db.js';

/** Error con mensaje apto para enseñar a la persona. Cualquier otro se convierte en genérico. */
export class ErrorPublico extends Error {
  constructor(public estado: number, mensaje: string) { super(mensaje); }
}

export const json = (datos: unknown, estado = 200) =>
  new Response(JSON.stringify(datos), { status: estado, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

export const pdf = (bytes: Uint8Array, nombre: string) =>
  new Response(Buffer.from(bytes), { headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="${nombre}"`, 'Cache-Control': 'no-store' } });

export function env(nombre: string): string {
  const v = process.env[nombre];
  if (!v) throw new Error(`Falta la variable de entorno ${nombre}`);
  return v;
}

/** Envuelve un manejador: errores públicos con su mensaje, el resto sin detalles ni datos personales en el log. */
export const manejar = (nombre: string, fn: (req: Request) => Promise<Response>) => async (req: Request): Promise<Response> => {
  try {
    return await fn(req);
  } catch (e) {
    if (e instanceof ErrorPublico) return json({ error: e.message }, e.estado);
    console.error(`[${nombre}]`, e instanceof Error ? e.message : 'error desconocido');
    return json({ error: 'Algo ha fallado por nuestra parte. Inténtalo de nuevo en unos minutos.' }, 500);
  }
};

export async function cuerpo<E extends ZodTypeAny>(req: Request, esquema: E): Promise<Inferir<E>> {
  const texto = await req.text();
  if (texto.length > 50_000) throw new ErrorPublico(413, 'El envío es demasiado grande.');
  let datos: unknown;
  try { datos = JSON.parse(texto); } catch { throw new ErrorPublico(400, 'No hemos entendido el envío.'); }
  const r = esquema.safeParse(datos);
  if (!r.success) throw new ErrorPublico(400, 'Revisa los campos: falta algún dato o no tiene el formato correcto.');
  return r.data;
}

/** Límite de envíos por IP. La IP se guarda cifrada con una sal, nunca en claro. */
export async function limitar(req: Request, accion: string, max: number, ventanaSegundos: number) {
  const ip = req.headers.get('x-real-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  const clave = createHash('sha256').update(`${env('SAL_INTERNA')}|${accion}|${ip}`).digest('hex');
  if (!(await rpc<boolean>('limitar', { p_clave: clave, p_max: max, p_ventana_s: ventanaSegundos })))
    throw new ErrorPublico(429, 'Demasiados intentos seguidos. Espera unos minutos y vuelve a probar.');
}

export interface Perfil {
  id: string; email: string; nombre: string | null; rol: 'owner' | 'admin_empresa' | 'alumno'; itinerario: string;
  empresa: { id: string | null; razon_social: string; cif: string | null; sector: string | null; onboarding: Record<string, any>; stripe_customer_id: string | null; renovacion?: 'automatica' | 'cancelada' | null };
  licencia: { plan: string; plazas: number; fin: string; cursos?: string[] | null } | null;
  completados: string[];
  certificado: { codigo: string; fecha: string; version: string } | null;
}

export async function conPerfil(req: Request, opciones: { licencia?: boolean; admin?: boolean } = {}): Promise<Perfil> {
  const token = req.headers.get('authorization')?.replace(/^Bearer /, '');
  const id = token ? await sesion(token) : null;
  const p = id ? await rpc<Perfil | null>('perfil', { p_usuario: id }) : null;
  if (!p) throw new ErrorPublico(401, 'Tu sesión ha caducado. Vuelve a entrar con tu correo.');
  if (opciones.admin && (p.rol === 'alumno' || !p.empresa.id)) throw new ErrorPublico(403, 'Solo puede hacerlo quien administra la empresa.');
  if (opciones.licencia && !p.licencia) throw new ErrorPublico(402, 'La licencia de tu empresa no está activa.');
  return p;
}

/** Curso principal: «alfabetizacion». Una licencia con lista de cursos solo abre esos. */
export const puedeCurso = (p: Perfil, curso: string) => !p.licencia?.cursos || p.licencia.cursos.includes(curso);
export function exigirCurso(p: Perfil, curso: string) {
  if (!puedeCurso(p, curso)) throw new ErrorPublico(403, 'Tu licencia no incluye este curso.');
}
