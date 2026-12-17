import { useCallback, useEffect, useState } from 'react';
import { enviar, fecha, leer, mensaje } from '../../lib/cliente/sesion';
import { Accion, ConPerfil } from './comun';
import { ibanLegible } from '../../lib/iban';

interface Solicitud { id: string; nombre: string; email: string; actividad: string | null; web: string | null; mensaje: string | null; codigo_propuesto: string | null; creado: string }
interface Afiliado { id: string; nombre: string; email: string; codigo: string; aprobado: string; beneficiario: string | null; iban: string | null; ventas: number; pendiente_cent: number; a_pagar_cent: number; pagado_cent: number }
const euros = (c: number) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(c / 100);

function Panel() {
  const [d, setD] = useState<{ solicitudes: Solicitud[]; afiliados: Afiliado[] } | null>(null);
  const [error, setError] = useState('');
  const cargar = useCallback(() => leer<typeof d>('admin-afiliados').then(setD, (e) => setError(mensaje(e))), []);
  useEffect(() => { cargar(); }, [cargar]);
  if (error) return <p className="aviso aviso--atencion" role="alert">{error}</p>;
  if (!d) return <p className="etiqueta" role="status">Cargando…</p>;
  const hacer = (datos: object) => async () => { await enviar('admin-afiliados', datos); await cargar(); };
  return (
    <div>
      <p className="etiqueta"><a href="/aula">Aula</a> · Propietario</p>
      <h1 className="mt-2">Afiliados</h1>
      <section className="mt-10" aria-labelledby="sol"><h2 id="sol">Solicitudes</h2>
        {d.solicitudes.length === 0 ? <p className="mt-3">No hay ninguna pendiente.</p> : d.solicitudes.map((s) => <Solicitud key={s.id} s={s} alTerminar={cargar} />)}</section>
      <section className="mt-14" aria-labelledby="act"><h2 id="act">Afiliados activos</h2>
        {d.afiliados.length === 0 ? <p className="mt-3">Todavía no hay ninguno.</p> :
          <table className="tabla mt-4"><thead><tr><th scope="col">Afiliado</th><th scope="col">Código</th><th scope="col">Cobro</th><th scope="col">Ventas</th><th scope="col">Pendiente</th><th scope="col">A pagar</th><th scope="col">Pagado</th><th scope="col">Acciones</th></tr></thead><tbody>
            {d.afiliados.map((a) => <tr key={a.id}><th scope="row" className="break-all font-normal"><strong className="block break-normal">{a.nombre}</strong>{a.email}</th><td data-col="Código">{a.codigo}</td><td data-col="Cobro">{a.iban ? <><span className="block">{a.beneficiario}</span><span className="whitespace-nowrap">{ibanLegible(a.iban)}</span></> : <span className="text-grafito">Sin datos todavía</span>}</td><td data-col="Ventas">{a.ventas}</td><td data-col="Pendiente">{euros(a.pendiente_cent)}</td><td data-col="A pagar"><strong>{euros(a.a_pagar_cent)}</strong></td><td data-col="Pagado">{euros(a.pagado_cent)}</td>
              <td data-col="Acciones"><div className="flex flex-col gap-2">
                {a.a_pagar_cent > 0 && <Accion hacer={async () => { if (confirm(`¿Has transferido ${euros(a.a_pagar_cent)} a ${a.nombre}${a.iban ? ` (IBAN …${a.iban.slice(-4)})` : ''}? Se marcarán como pagadas.`)) await hacer({ accion: 'pagado', id: a.id })(); }}>Marcar pagado</Accion>}
                <button className="min-h-[44px] text-left underline" onClick={async () => { if (confirm(`¿Dar de baja a ${a.nombre}? Su código deja de funcionar; lo ya ganado se le sigue debiendo.`)) await hacer({ accion: 'baja', id: a.id })().catch((e) => setError(mensaje(e))); }}>Dar de baja</button>
              </div></td></tr>)}
          </tbody></table>}
        <p className="mt-4 text-grafito">«Pendiente» son ventas de menos de 14 días (garantía). «A pagar», lo que el afiliado ya puede facturarte. Al marcar pagado se cierran todas las que estén a pagar.</p></section>
    </div>
  );
}

function Solicitud({ s, alTerminar }: { s: Solicitud; alTerminar: () => Promise<void> }) {
  const [codigo, setCodigo] = useState(s.codigo_propuesto ?? '');
  return (
    <article className="ficha mt-4">
      <h3>{s.nombre}</h3>
      <p className="mt-1 break-all">{s.email} · {fecha(s.creado)}</p>
      {s.actividad && <p className="mt-2"><strong>Actividad:</strong> {s.actividad}</p>}
      {s.web && <p className="mt-1 break-all"><strong>Web:</strong> {s.web}</p>}
      {s.mensaje && <p className="mt-1"><strong>Cómo lo difundirá:</strong> {s.mensaje}</p>}
      <label className="mt-4 block" htmlFor={`cod-${s.id}`}>Código</label>
      <input className="mt-1 max-w-[320px] uppercase" id={`cod-${s.id}`} value={codigo} maxLength={24} onInput={(e) => setCodigo(e.currentTarget.value.toUpperCase())} />
      <div className="mt-4 flex flex-wrap gap-3">
        <Accion hacer={async () => { await enviar('admin-afiliados', { accion: 'aprobar', id: s.id, codigo }); await alTerminar(); }}>Aprobar y enviar su acceso</Accion>
        <Accion secundario hacer={async () => { if (confirm(`¿Rechazar la solicitud de ${s.nombre}? No se le envía ningún correo.`)) { await enviar('admin-afiliados', { accion: 'rechazar', id: s.id }); await alTerminar(); } }}>Rechazar</Accion>
      </div>
    </article>
  );
}

export default function AdminAfiliados() {
  return <ConPerfil>{(p) => p.rol === 'owner' ? <Panel /> : <p className="aviso aviso--atencion" role="alert">Esta página es solo para el propietario.</p>}</ConPerfil>;
}
