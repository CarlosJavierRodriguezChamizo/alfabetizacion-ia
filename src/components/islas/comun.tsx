import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { auth, ErrorApi, leer, mensaje, type MiPerfil } from '../../lib/cliente/sesion';

/** Carga el perfil y resuelve los estados comunes del aula: cargando, sin sesión y error. */
export function ConPerfil({ children }: { children: (p: MiPerfil, recargar: () => Promise<void>) => ReactNode }) {
  const [p, setP] = useState<MiPerfil | null>(null);
  const [error, setError] = useState<{ sinSesion: boolean; texto: string } | null>(null);
  const cargar = useCallback(async () => {
    try { setP(await leer<MiPerfil>('perfil')); setError(null); } catch (e) { setError({ sinSesion: e instanceof ErrorApi && e.estado === 401, texto: mensaje(e) }); }
  }, []);
  useEffect(() => { cargar(); }, [cargar]);
  if (error?.sinSesion) return <PedirEnlace />;
  if (error) return <div className="aviso aviso--atencion" role="alert"><p>{error.texto}</p><button className="mt-2 min-h-[44px] underline" onClick={cargar}>Volver a probar</button></div>;
  if (!p) return <p className="etiqueta" role="status">Abriendo tu aula…</p>;
  return <>{children(p, cargar)}</>;
}

export function PedirEnlace({ titulo = 'Entra con tu correo', afiliado }: { titulo?: string; afiliado?: boolean }) {
  const [estado, setEstado] = useState<'libre' | 'enviando' | 'hecho'>('libre');
  const [error, setError] = useState('');
  if (estado === 'hecho') return <div role="status"><h1>Mira tu correo</h1><p className="mt-5">{afiliado ? 'Si ese correo es de un afiliado activo, en un minuto te llega un botón para abrir tu panel. Sirve una sola vez. Si no llega, revisa el correo no deseado.' : <>Si ese correo tiene una plaza, en un minuto te llega un botón para entrar. Sirve una sola vez. Si no llega, revisa el correo no deseado o comprueba con tu empresa con qué dirección te apuntaron.</>}</p></div>;
  return (
    <form data-tarea-principal onSubmit={async (e) => {
      e.preventDefault(); setEstado('enviando'); setError('');
      const f = new FormData(e.currentTarget);
      try {
        const r = await fetch(afiliado ? '/api/afiliados' : '/api/acceso', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...(afiliado && { accion: 'acceso' }), email: f.get('email'), web: f.get('web') }) });
        if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error);
        setEstado('hecho');
      } catch (x) { setError(mensaje(x)); setEstado('libre'); }
    }}>
      <h1>{titulo}</h1>
      <p className="mt-4">Sin contraseña: te mandamos un botón para entrar.</p>
      <div className="mt-6 max-w-[440px]">
        <label htmlFor="email">Tu correo del trabajo</label>
        <input className="mt-1" id="email" name="email" type="email" required autoComplete="email" />
        <div className="oculto-campo" aria-hidden="true"><label>No rellenes esto<input type="text" name="web" tabIndex={-1} autoComplete="off" /></label></div>
        <button className="boton mt-4 w-full sm:w-auto" disabled={estado === 'enviando'} aria-busy={estado === 'enviando'}>{estado === 'enviando' ? 'Enviando…' : 'Enviarme el enlace'}</button>
        {error && <p className="error mt-3" role="alert">{error}</p>}
      </div>
    </form>
  );
}

export async function salir() { await auth().signOut({ scope: 'local' }); location.href = '/aula'; }

export { Visto } from './Visto';

/** Botón que espera, bloquea el doble clic y enseña el error debajo. */
export function Accion({ hacer, children, secundario }: { hacer: () => Promise<void>; children: ReactNode; secundario?: boolean }) {
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState('');
  return <span className="block sm:inline-block"><button type="button" className={`boton w-full sm:w-auto ${secundario ? 'boton--secundario' : ''}`} disabled={ocupado} aria-busy={ocupado} onClick={async () => { setOcupado(true); setError(''); try { await hacer(); } catch (e) { setError(mensaje(e)); } finally { setOcupado(false); } }}>{children}</button>{error && <span className="error mt-2 block" role="alert">{error}</span>}</span>;
}
