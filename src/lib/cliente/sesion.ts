import { AuthClient } from '@supabase/auth-js';

/** Solo la parte de acceso de Supabase: los datos pasan siempre por nuestra API, y así el aula descarga la mitad. */
let c: InstanceType<typeof AuthClient> | undefined;
export function auth() {
  const url = import.meta.env.PUBLIC_SUPABASE_URL, clave = import.meta.env.PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !clave) throw new Error('El aula todavía no está conectada.');
  return (c ??= new AuthClient({ url: `${url}/auth/v1`, headers: { apikey: clave, Authorization: `Bearer ${clave}` }, detectSessionInUrl: false, storageKey: 'aeia-sesion' }));
}

export class ErrorApi extends Error { constructor(public estado: number, m: string) { super(m); } }

async function pedir(ruta: string, opciones: { metodo?: 'POST'; datos?: unknown } = {}) {
  const { data } = await auth().getSession();
  if (!data.session) throw new ErrorApi(401, 'Tienes que entrar primero.');
  const r = await fetch(`/api/${ruta}`, {
    method: opciones.metodo ?? 'GET',
    headers: { Authorization: `Bearer ${data.session.access_token}`, ...(opciones.datos !== undefined && { 'Content-Type': 'application/json' }) },
    body: opciones.datos !== undefined ? JSON.stringify(opciones.datos) : undefined,
  });
  if (!r.ok) throw new ErrorApi(r.status, (await r.json().catch(() => ({}))).error ?? 'Algo ha fallado. Inténtalo de nuevo.');
  return r;
}
export const leer = async <T,>(ruta: string): Promise<T> => (await pedir(ruta)).json();
export const enviar = async <T,>(ruta: string, datos: unknown = {}): Promise<T> => (await pedir(ruta, { metodo: 'POST', datos })).json();
export async function descargar(ruta: string, nombre: string) {
  const url = URL.createObjectURL(await (await pedir(ruta)).blob());
  Object.assign(document.createElement('a'), { href: url, download: nombre }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
export const mensaje = (e: unknown) => (e instanceof Error && e.message) || 'Algo ha fallado. Inténtalo de nuevo.';
export const fecha = (f: string) => new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeZone: 'Europe/Madrid' }).format(new Date(f));

export interface MiPerfil {
  email: string; nombre: string | null; rol: 'owner' | 'admin_empresa' | 'alumno'; itinerario: string;
  empresa: { razon_social: string | null }; licencia: { plan: string; plazas: number; fin: string } | null;
  completados: string[]; certificado: { codigo: string; fecha: string; version: string } | null;
  modulos: { slug: string; numero: string; titulo: string; duracion_min: number }[];
  /** Cursos de herramientas (ChatGPT, Claude, Copilot): en todos los planes, con constancia propia. */
  cursos: { id: string; titulo: string; herramienta: string; nivel: string; descripcion: string; modulos: { slug: string; numero: string; titulo: string; duracion_min: number }[] }[];
}
