import { useCallback, useEffect, useState } from 'react';
import { descargar, enviar, fecha, leer, mensaje } from '../../lib/cliente/sesion';
import { Accion, ConPerfil } from './comun';
import { ITINERARIOS, planPorId, type Itinerario } from '../../consts';

interface Herramienta { nombre: string; uso: string; datos: boolean }
interface Persona { id: string; email: string; nombre: string | null; itinerario: string; completados: number; herramientas?: number; certificado: { codigo: string } | null }
interface Datos { razon_social: string; sector: string | null; onboarding: { responsable?: string; herramientas?: Herramienta[] }; licencia: { plan: string; plazas: number; fin: string } | null; renovacion: 'automatica' | 'cancelada' | null; total_modulos: number; equipo: Persona[] }
const ESTADOS: Record<string, string> = { invitada: 'Invitación enviada', reenviada: 'Ya estaba: le hemos mandado otro enlace', sin_plazas: 'No quedan plazas', otra_empresa: 'No podemos invitar a este correo. Escríbenos', sin_licencia: 'La licencia no está activa', error: 'No se ha podido enviar. Prueba otra vez' };

function Panel() {
  const [d, setD] = useState<Datos | null>(null);
  const [error, setError] = useState('');
  const cargar = useCallback(() => leer<Datos>('empresa').then(setD, (e) => setError(mensaje(e))), []);
  useEffect(() => { cargar(); }, [cargar]);
  if (error) return <p className="aviso aviso--atencion" role="alert">{error}</p>;
  if (!d) return <p className="etiqueta" role="status">Cargando el equipo…</p>;
  const listo = !!d.onboarding.responsable, certificados = d.equipo.filter((x) => x.certificado).length;
  return (
    <div>
      <p className="etiqueta"><a href="/aula">Aula</a> · {d.razon_social}</p>
      <h1 className="mt-2">Tu empresa</h1>
      {d.licencia && <p className="mt-3">{planPorId(d.licencia.plan)?.nombre}: {d.equipo.length} de {d.licencia.plazas} plazas usadas, contando la tuya. {d.renovacion === 'automatica' ? `Se renueva sola el ${fecha(d.licencia.fin)}.` : d.renovacion === 'cancelada' ? `No se renovará: el acceso dura hasta el ${fecha(d.licencia.fin)}.` : `Válido hasta el ${fecha(d.licencia.fin)}.`}</p>}
      <section className="mt-10" aria-labelledby="inv" data-tarea-principal><h2 id="inv">Invita a tu equipo</h2><Invitar alTerminar={cargar} /></section>
      <section className="mt-14" aria-labelledby="eq"><h2 id="eq">Cómo va cada persona</h2>
        <table className="tabla mt-4"><thead><tr><th scope="col">Persona</th><th scope="col">Itinerario</th><th scope="col">Avance</th><th scope="col">Certificado</th></tr></thead><tbody>
          {d.equipo.map((x) => <tr key={x.id}><th scope="row" className="break-all font-normal">{x.nombre && <strong className="block break-normal">{x.nombre}</strong>}{x.email}</th><td data-col="Itinerario">{ITINERARIOS[x.itinerario as Itinerario]}</td><td data-col="Avance">{x.completados} de {d.total_modulos} módulos{!!x.herramientas && <span className="etiqueta block">y {x.herramientas} de cursos de herramientas</span>}</td>
            <td data-col="Certificado">{x.certificado ? <button className="min-h-[44px] underline" onClick={() => descargar(`certificado?codigo=${x.certificado!.codigo}`, `certificado-${x.certificado!.codigo}.pdf`).catch((e) => setError(mensaje(e)))}>Descargar<span className="sr-only"> el de {x.nombre}</span></button> : <span className="text-grafito">Pendiente</span>}</td></tr>)}
        </tbody></table></section>
      <section className="mt-14" aria-labelledby="dat"><h2 id="dat">Datos para el dossier</h2><p className="mt-3">Con esto se rellenan vuestra política de uso y el inventario de herramientas.</p><Onboarding d={d} alGuardar={cargar} /></section>
      <section className="ficha mt-14 !border-2 !border-azul" aria-labelledby="dos"><h2 id="dos">Dossier de cumplimiento</h2>
        <p className="mt-3">{listo ? `Sale con lo que hay hoy: ${certificados} de ${d.equipo.length} personas con certificado. Vuelve a descargarlo cuando terminen los demás.` : 'Rellena antes los datos de arriba.'}</p>
        {listo && <div className="mt-5"><Accion hacer={() => descargar('dossier', 'dossier-alfabetizacion-ia.pdf')}>Descargar el dossier</Accion></div>}</section>
      <section className="mt-14" aria-labelledby="kit"><h2 id="kit">Kit de gerencia</h2>
        <p className="mt-3">Un guion para presentar el curso en 10 minutos, un plan de 30 días, el cartel con las normas para colgar y una hoja para aprobar herramientas nuevas. {listo ? 'Sale con vuestros datos.' : 'Si rellenas antes los datos de arriba, sale con vuestro responsable y vuestras herramientas.'}</p>
        <div className="mt-5"><Accion secundario hacer={() => descargar('dossier?pieza=kit', 'kit-gerencia-alfabetizacion-ia.pdf')}>Descargar el kit</Accion></div></section>
      <section className="mt-14" aria-labelledby="fac"><h2 id="fac">Facturas y renovación</h2><p className="mt-3">En Stripe ves y descargas las facturas, cambias la tarjeta o cancelas la próxima renovación. Si cancelas, el acceso sigue hasta la fecha de arriba y los certificados no caducan.</p><div className="mt-4"><Accion secundario hacer={async () => { location.href = (await enviar<{ url: string }>('portal')).url; }}>Facturas, tarjeta o cancelar</Accion></div></section>
    </div>
  );
}

function Invitar({ alTerminar }: { alTerminar: () => Promise<void> }) {
  const [texto, setTexto] = useState('');
  const [it, setIt] = useState('general');
  const [res, setRes] = useState<{ email: string; estado: string }[]>([]);
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const correos = [...new Set(texto.split(/[\s,;<>]+/).filter((x) => x.includes('@')).map((x) => x.toLowerCase()))];
  return (
    <form className="mt-4 max-w-[640px]" onSubmit={async (e) => {
      e.preventDefault(); setError(''); setRes([]);
      if (!correos.length) return setError('Escribe al menos un correo.');
      setOcupado(true);
      try {
        for (let i = 0; i < correos.length; i += 25) { const r = await enviar<{ resultados: typeof res }>('invitar', { emails: correos.slice(i, i + 25), itinerario: it }); setRes((a) => [...a, ...r.resultados]); }
        setTexto('');
      } catch (x) { setError(mensaje(x)); }
      await alTerminar(); setOcupado(false);
    }}>
      <label htmlFor="correos">Correos</label><p id="c-ay" className="text-grafito">Pega la lista entera: separados por comas, espacios o líneas.</p>
      <textarea id="correos" aria-describedby="c-ay" rows={3} className="mt-1" value={texto} onChange={(e) => setTexto(e.target.value)} />
      <label htmlFor="it" className="mt-4 block">Itinerario de estas personas</label>
      <select id="it" className="mt-1" value={it} onChange={(e) => setIt(e.target.value)}>{Object.entries(ITINERARIOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      <button className="boton mt-5 w-full sm:w-auto" disabled={ocupado} aria-busy={ocupado}>{ocupado ? 'Enviando…' : correos.length > 1 ? `Enviar ${correos.length} invitaciones` : 'Enviar invitación'}</button>
      {error && <p className="error mt-3" role="alert">{error}</p>}
      <ul className="mt-4" role="status">{res.map((r) => <li key={r.email} className="entra max-w-none break-all border-b border-linea py-2">{r.email}: <strong>{ESTADOS[r.estado] ?? r.estado}</strong></li>)}</ul>
    </form>
  );
}

const VACIA: Herramienta = { nombre: '', uso: '', datos: false };
function Onboarding({ d, alGuardar }: { d: Datos; alGuardar: () => Promise<void> }) {
  const [sector, setSector] = useState(d.sector ?? '');
  const [responsable, setResponsable] = useState(d.onboarding.responsable ?? '');
  const [hs, setHs] = useState<Herramienta[]>(d.onboarding.herramientas ?? [VACIA]);
  const [estado, setEstado] = useState('');
  const [error, setError] = useState('');
  const poner = (i: number, c: Partial<Herramienta>) => setHs(hs.map((h, j) => (j === i ? { ...h, ...c } : h)));
  return (
    <form className="mt-5 max-w-[640px]" onChange={() => setEstado('')} onSubmit={async (e) => { e.preventDefault(); setError(''); try { await enviar('empresa', { sector, responsable, herramientas: hs }); setEstado('Guardado. El dossier ya sale con estos datos.'); await alGuardar(); } catch (x) { setError(mensaje(x)); } }}>
      <label htmlFor="sec">A qué os dedicáis</label><input id="sec" type="text" required minLength={2} maxLength={80} value={sector} onChange={(e) => setSector(e.target.value)} />
      <label htmlFor="res" className="mt-4 block">Quién responde del uso de la IA</label><p id="res-ay" className="text-grafito">Nombre y cargo. A esta persona le preguntará el equipo.</p><input id="res" aria-describedby="res-ay" type="text" required minLength={2} maxLength={80} value={responsable} onChange={(e) => setResponsable(e.target.value)} />
      {hs.map((h, i) => (
        <fieldset key={i} className="mt-6 border-t border-linea pt-4"><legend className="sr-only">Herramienta {i + 1}</legend>
          <label htmlFor={`n${i}`}>Herramienta de IA {i + 1}</label><input id={`n${i}`} type="text" required minLength={2} maxLength={60} value={h.nombre} onChange={(e) => poner(i, { nombre: e.target.value })} />
          <label htmlFor={`u${i}`} className="mt-3 block">Para qué la usáis</label><input id={`u${i}`} type="text" required minLength={2} maxLength={160} value={h.uso} onChange={(e) => poner(i, { uso: e.target.value })} />
          <label className="mt-3 flex min-h-[44px] items-center gap-3 font-normal"><input type="checkbox" className="h-6 w-6 flex-none accent-[color:var(--azul)]" checked={h.datos} onChange={(e) => poner(i, { datos: e.target.checked })} />Se tratan datos personales con ella</label>
          {hs.length > 1 && <button type="button" className="min-h-[44px] underline" onClick={() => setHs(hs.filter((_, j) => j !== i))}>Quitar</button>}</fieldset>))}
      {hs.length < 20 && <button type="button" className="mt-3 min-h-[44px] underline" onClick={() => setHs([...hs, VACIA])}>Añadir otra herramienta</button>}
      <div className="mt-5"><button className="boton boton--secundario w-full sm:w-auto">Guardar los datos</button></div>
      {estado && <p className="entra mt-3 font-bold text-visto" role="status">{estado}</p>}{error && <p className="error mt-3" role="alert">{error}</p>}
    </form>
  );
}
export default function Empresa() { return <ConPerfil>{(p) => (p.rol === 'alumno' ? <p className="aviso">Esta página es para quien administra la empresa. <a href="/aula">Ir a mis módulos</a></p> : <Panel />)}</ConPerfil>; }
