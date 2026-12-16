import { useEffect, useState } from 'react';
import { auth } from '../../lib/cliente/sesion';
import { PedirEnlace } from './comun';

/** El código se canjea al pulsar, no al abrir: los antivirus de correo abren enlaces y lo gastarían. */
export default function Entrar() {
  const [codigo, setCodigo] = useState<{ c: string; t: string; d: string } | null | undefined>();
  const [estado, setEstado] = useState<'libre' | 'entrando' | 'caducado'>('libre');
  useEffect(() => {
    const h = new URLSearchParams(location.hash.slice(1));
    // Solo destinos conocidos: el enlace no puede mandar a otra web.
    setCodigo(h.get('c') ? { c: h.get('c')!, t: h.get('t') ?? 'magiclink', d: h.get('d') === '/afiliados/panel' ? '/afiliados/panel' : '/aula' } : null);
  }, []);
  if (codigo === undefined) return null;
  if (!codigo) return <PedirEnlace />;
  const afiliado = codigo.d !== '/aula';
  if (estado === 'caducado') return <PedirEnlace titulo="Ese enlace ya no sirve. Pide otro" afiliado={afiliado} />;
  return <div><h1>Ya casi estás dentro</h1><p className="mt-4">Pulsa para abrir {afiliado ? 'tu panel de afiliado' : 'tu aula'}.</p>
    <button className="boton mt-6 w-full sm:w-auto" disabled={estado === 'entrando'} aria-busy={estado === 'entrando'} onClick={async () => {
      setEstado('entrando');
      try {
        const { error } = await auth().verifyOtp({ token_hash: codigo.c, type: codigo.t === 'signup' ? 'signup' : 'magiclink' });
        if (error) throw error;
        location.replace(codigo.d);
      } catch { setEstado('caducado'); }
    }}>{afiliado ? 'Abrir mi panel' : 'Entrar en el aula'}</button></div>;
}
