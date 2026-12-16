import { createClient, type SupabaseClient } from '@supabase/supabase-js';

let cliente: SupabaseClient | undefined;
function supabase() {
  const url = process.env.SUPABASE_URL, clave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !clave) throw new Error('Faltan SUPABASE_URL o SUPABASE_SERVICE_ROLE_KEY');
  return (cliente ??= createClient(url, clave, { auth: { persistSession: false, autoRefreshToken: false } }));
}

/** Llama a una función de supabase/migrations. Es la única puerta a los datos. */
export async function rpc<T>(nombre: string, args: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await supabase().rpc(nombre, args);
  if (error) throw new Error(`rpc ${nombre}: ${error.code ?? ''} ${error.message}`);
  return data as T;
}

export async function sesion(token: string): Promise<string | null> {
  const { data, error } = await supabase().auth.getUser(token);
  return error ? null : data.user.id;
}

/** Enlaces a los vídeos, que están en un almacén privado. Caducan: compartir uno no regala el curso. */
export async function enlacesVideo(archivos: string[]): Promise<(string | null)[]> {
  const { data, error } = await supabase().storage.from('curso').createSignedUrls(archivos.map((a) => `${a}.mp4`), 4 * 3600);
  if (error) { console.error('[videos]', error.message); return archivos.map(() => null); }
  return data.map((d) => (d.error ? null : d.signedUrl));
}

/** Crea el usuario si no existe y devuelve un enlace de un solo uso.
 *  El enlace lleva a una página con un botón: así los antivirus de correo que abren
 *  enlaces por su cuenta no lo gastan. El código va tras la almohadilla y no llega a logs. */
export async function enlaceAcceso(email: string, destino?: '/afiliados/panel'): Promise<{ id: string; url: string }> {
  const { data, error } = await supabase().auth.admin.generateLink({ type: 'magiclink', email });
  if (error || !data.user || !data.properties) throw new Error(`enlace de acceso: ${error?.code ?? 'sin datos'}`);
  const { hashed_token, verification_type } = data.properties;
  return { id: data.user.id, url: `${sitio()}/aula/entrar#c=${hashed_token}&t=${verification_type}${destino ? `&d=${destino}` : ''}` };
}

export const sitio = () => process.env.SITE_ORIGIN ?? 'https://alfabetizacionenia.com';
