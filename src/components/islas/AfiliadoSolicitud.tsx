import { useState } from 'react';
import { mensaje } from '../../lib/cliente/sesion';

/** Solicitud para entrar en el programa. La aprueba el propietario. */
export default function AfiliadoSolicitud() {
  const [estado, setEstado] = useState<'libre' | 'enviando' | 'hecho'>('libre');
  const [error, setError] = useState('');
  if (estado === 'hecho') return <div className="aviso" role="status"><p><strong>Solicitud recibida.</strong> La revisamos a mano, normalmente en uno o dos días laborables. Si la aprobamos, te llega un correo con tu código y el acceso a tu panel.</p></div>;
  return (
    <form className="max-w-[560px]" onSubmit={async (e) => {
      e.preventDefault(); setEstado('enviando'); setError('');
      const f = new FormData(e.currentTarget), v = (k: string) => String(f.get(k) ?? '');
      try {
        const r = await fetch('/api/afiliados', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
          accion: 'solicitud', nombre: v('nombre'), email: v('email'), actividad: v('actividad'), web: v('web'), mensaje: v('mensaje'),
          codigo: v('codigo'), acepto: f.get('acepto') === 'si', trampa: v('trampa') }) });
        if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error);
        setEstado('hecho');
      } catch (x) { setError(mensaje(x)); setEstado('libre'); }
    }}>
      <label htmlFor="af-nombre">Nombre y apellidos, o el de tu empresa</label>
      <input className="mt-1" id="af-nombre" name="nombre" required minLength={2} maxLength={120} autoComplete="name" />
      <label className="mt-5 block" htmlFor="af-email">Correo</label>
      <input className="mt-1" id="af-email" name="email" type="email" required autoComplete="email" />
      <label className="mt-5 block" htmlFor="af-actividad">A qué te dedicas</label>
      <p id="af-actividad-ayuda" className="text-grafito">Por ejemplo: asesoría laboral en Málaga, consultor de procesos, formador.</p>
      <input className="mt-1" id="af-actividad" name="actividad" required minLength={2} maxLength={200} aria-describedby="af-actividad-ayuda" />
      <label className="mt-5 block" htmlFor="af-web">Web o perfil de LinkedIn <span className="text-grafito">(opcional)</span></label>
      <input className="mt-1" id="af-web" name="web" maxLength={300} inputMode="url" />
      <label className="mt-5 block" htmlFor="af-codigo">El código que te gustaría</label>
      <p id="af-codigo-ayuda" className="text-grafito">Letras sin tilde, números o guiones, de 3 a 24. Por ejemplo, ASESORIAPEREZ. Si ya está cogido, te proponemos otro.</p>
      <input className="mt-1 uppercase" id="af-codigo" name="codigo" required pattern="[A-Za-z0-9\-]{3,24}" maxLength={24} aria-describedby="af-codigo-ayuda" autoCapitalize="characters" />
      <label className="mt-5 block" htmlFor="af-mensaje">Cómo piensas darlo a conocer <span className="text-grafito">(opcional)</span></label>
      <textarea className="mt-1" id="af-mensaje" name="mensaje" rows={4} maxLength={1500} />
      <div className="oculto-campo" aria-hidden="true"><label>No rellenes esto<input type="text" name="trampa" tabIndex={-1} autoComplete="off" /></label></div>
      <label className="mt-6 flex items-start gap-3"><input type="checkbox" name="acepto" value="si" required className="mt-1.5" /><span>He leído las condiciones del programa de esta página y las acepto.</span></label>
      <button className="boton mt-6 w-full sm:w-auto" disabled={estado === 'enviando'} aria-busy={estado === 'enviando'}>{estado === 'enviando' ? 'Enviando…' : 'Enviar la solicitud'}</button>
      {error && <p className="error mt-3" role="alert">{error}</p>}
    </form>
  );
}
