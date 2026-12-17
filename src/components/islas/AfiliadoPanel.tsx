import { useEffect, useState } from 'react';
import { ibanLimpio, ibanValido } from '../../lib/iban';
import { enviar, ErrorApi, fecha, leer, mensaje } from '../../lib/cliente/sesion';
import { PedirEnlace, salir } from './comun';
import { Copiar } from './Copiar';
import { planPorId, TITULAR } from '../../consts';

interface Venta { fecha: string; empresa: string | null; plan: string; importe_cent: number; comision_cent: number; estado: 'pendiente' | 'a_pagar' | 'pagada' | 'anulada' }
interface Cobro { beneficiario: string; iban_final: string; actualizado: string }
interface Datos { nombre: string; codigo: string; comision_pct: number; cobro: Cobro | null; ventas: Venta[] }
const euros = (c: number) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(c / 100);
const ESTADO: Record<Venta['estado'], string> = { pendiente: 'Pendiente (garantía)', a_pagar: 'Lista para facturar', pagada: 'Pagada', anulada: 'Anulada: hubo devolución' };

export default function AfiliadoPanel() {
  const [d, setD] = useState<Datos | null>(null);
  const [error, setError] = useState<{ sinSesion: boolean; texto: string } | null>(null);
  useEffect(() => { leer<Datos>('afiliados').then(setD, (e) => setError({ sinSesion: e instanceof ErrorApi && e.estado === 401, texto: mensaje(e) })); }, []);
  if (error?.sinSesion) return <PedirEnlace titulo="Entra en tu panel de afiliado" afiliado />;
  if (error) return <div className="aviso aviso--atencion" role="alert"><p>{error.texto}</p><button className="mt-2 min-h-[44px] underline" onClick={salir}>Entrar con otro correo</button></div>;
  if (!d) return <p className="etiqueta" role="status">Abriendo tu panel…</p>;
  const suma = (e: Venta['estado']) => d.ventas.filter((v) => v.estado === e).reduce((s, v) => s + v.comision_cent, 0);
  const enlace = `https://alfabetizacionenia.com/?cupon=${d.codigo}`;
  return (
    <div>
      <h1>Tu panel de afiliado</h1>
      <p className="mt-3">Hola, {d.nombre}. Quien use tu código paga un 10 % menos el primer año y tú cobras un {String(d.comision_pct).replace('.', ',')} % de lo que pague sin IVA.</p>
      <section className="ficha mt-8" aria-labelledby="cod" data-tarea-principal><h2 id="cod">Tu código y tu enlace</h2>
        <p className="mt-3 text-[length:var(--t-md)] font-bold tracking-wide">{d.codigo}</p>
        <div className="mt-2"><Copiar texto={d.codigo}>Copiar el código</Copiar></div>
        <p className="mt-5 break-all">{enlace}</p>
        <div className="mt-2"><Copiar texto={enlace}>Copiar el enlace</Copiar></div>
        <p className="mt-4 text-grafito">El enlace aplica el código solo, aunque la persona compre días después desde el mismo navegador. Si llega por otro camino, puede escribir el código en la página de pago.</p></section>
      <section className="mt-12" aria-labelledby="res"><h2 id="res">Tus comisiones</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="ficha"><dt>Pendiente</dt><dd className="mt-1 text-[length:var(--t-md)] font-bold">{euros(suma('pendiente'))}</dd><dd className="text-grafito">Dentro de los 14 días de garantía</dd></div>
          <div className="ficha !border-2 !border-azul"><dt>Lista para facturar</dt><dd className="mt-1 text-[length:var(--t-md)] font-bold">{euros(suma('a_pagar'))}</dd></div>
          <div className="ficha"><dt>Pagada</dt><dd className="mt-1 text-[length:var(--t-md)] font-bold">{euros(suma('pagada'))}</dd></div>
        </dl></section>
      <section className="mt-12" aria-labelledby="ven"><h2 id="ven">Ventas con tu código</h2>
        {d.ventas.length === 0 ? <p className="mt-3">Todavía no hay ninguna. Aparecen aquí en cuanto se paga.</p> :
          <table className="tabla mt-4"><thead><tr><th scope="col">Fecha</th><th scope="col">Empresa</th><th scope="col">Plan</th><th scope="col">Pagado sin IVA</th><th scope="col">Comisión</th><th scope="col">Estado</th></tr></thead><tbody>
            {d.ventas.map((v, i) => <tr key={i}><td data-col="Fecha">{fecha(v.fecha)}</td><th scope="row" className="font-normal">{v.empresa ?? '—'}</th><td data-col="Plan">{planPorId(v.plan)?.nombre ?? v.plan}</td><td data-col="Pagado sin IVA">{euros(v.importe_cent)}</td><td data-col="Comisión">{v.estado === 'anulada' ? <s>{euros(v.comision_cent)}</s> : euros(v.comision_cent)}</td><td data-col="Estado">{ESTADO[v.estado]}</td></tr>)}
          </tbody></table>}</section>
      <DatosCobro inicial={d.cobro} />
      <section className="mt-12" aria-labelledby="cob"><h2 id="cob">Cómo cobras</h2>
        <p className="mt-3">Una vez al mes, si tienes comisiones listas para facturar, envía tu factura por ese importe a hola@alfabetizacionenia.com. Te la pagamos por transferencia a la cuenta de «Tus datos de cobro» y aquí pasa a «Pagada».</p>
        <p className="mt-3">Datos para la factura: {TITULAR.nombre}, NIF {TITULAR.nif}, {TITULAR.domicilio}. Concepto: comisiones del programa de afiliados.</p></section>
      <p className="mt-12"><button className="min-h-[44px] underline" onClick={salir}>Salir</button></p>
    </div>
  );
}

/** Beneficiario e IBAN para la transferencia. El IBAN guardado solo se ve abreviado; para cambiarlo se escribe entero. */
function DatosCobro({ inicial }: { inicial: Cobro | null }) {
  const [cobro, setCobro] = useState(inicial);
  const [editando, setEditando] = useState(!inicial);
  const [beneficiario, setBeneficiario] = useState(inicial?.beneficiario ?? '');
  const [iban, setIban] = useState('');
  const [estado, setEstado] = useState<{ tipo: 'error' | 'ok'; texto: string } | null>(null);
  const [enviando, setEnviando] = useState(false);
  const guardar = async (e: { preventDefault(): void }) => {
    e.preventDefault();
    const limpio = ibanLimpio(iban);
    if (beneficiario.trim().length < 2) return setEstado({ tipo: 'error', texto: 'Escribe el nombre del titular de la cuenta.' });
    if (!ibanValido(limpio)) return setEstado({ tipo: 'error', texto: 'El IBAN no es correcto. Revisa que esté completo: en España son 24 caracteres y empieza por ES.' });
    setEnviando(true); setEstado(null);
    try {
      const r = await enviar<{ iban_final: string }>('afiliados', { accion: 'cobro', beneficiario: beneficiario.trim(), iban: limpio });
      setCobro({ beneficiario: beneficiario.trim(), iban_final: r.iban_final, actualizado: new Date().toISOString() });
      setIban(''); setEditando(false); setEstado({ tipo: 'ok', texto: 'Guardado. Te pagaremos a esta cuenta.' });
    } catch (err) { setEstado({ tipo: 'error', texto: mensaje(err) }); } finally { setEnviando(false); }
  };
  return (
    <section className="ficha mt-12" aria-labelledby="dcob"><h2 id="dcob">Tus datos de cobro</h2>
      {estado && <p className={`aviso mt-3 ${estado.tipo === 'ok' ? 'aviso--ok' : 'aviso--atencion'}`} role={estado.tipo === 'ok' ? 'status' : 'alert'}>{estado.texto}</p>}
      {!editando && cobro ? <>
        <dl className="mt-3"><dt className="etiqueta">Beneficiario</dt><dd>{cobro.beneficiario}</dd><dt className="etiqueta mt-2">IBAN</dt><dd>Termina en {cobro.iban_final}</dd></dl>
        <p className="mt-2 text-grafito">Actualizado el {fecha(cobro.actualizado)}. Por seguridad no mostramos el IBAN entero.</p>
        <button type="button" className="mt-3 min-h-[44px] underline" onClick={() => { setEditando(true); setEstado(null); }}>Cambiar la cuenta</button>
      </> : <form className="mt-3" onSubmit={guardar} noValidate>
        <p>La cuenta donde quieres cobrar las comisiones. Debe estar a nombre de quien emite la factura.</p>
        <label className="mt-4 block" htmlFor="cob-ben">Beneficiario (titular de la cuenta)</label>
        <input className="mt-1 w-full max-w-[480px]" id="cob-ben" autoComplete="name" maxLength={120} value={beneficiario} onInput={(e) => setBeneficiario(e.currentTarget.value)} required />
        <label className="mt-4 block" htmlFor="cob-iban">IBAN</label>
        <input className="mt-1 w-full max-w-[480px] uppercase" id="cob-iban" inputMode="text" autoComplete="off" spellCheck={false} maxLength={42} placeholder="ES00 0000 0000 0000 0000 0000" value={iban} onInput={(e) => setIban(e.currentTarget.value)} required />
        <div className="mt-4 flex flex-wrap gap-3">
          <button type="submit" className="boton" disabled={enviando}>{enviando ? 'Guardando…' : 'Guardar mis datos de cobro'}</button>
          {cobro && <button type="button" className="boton boton--secundario" onClick={() => { setEditando(false); setIban(''); setEstado(null); }}>Cancelar</button>}
        </div>
      </form>}
    </section>
  );
}
