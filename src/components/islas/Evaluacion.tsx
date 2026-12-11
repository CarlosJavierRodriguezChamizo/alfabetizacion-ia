import { useRef, useState } from 'react';
import { descargar, enviar, leer, mensaje, type MiPerfil } from '../../lib/cliente/sesion';
import { Accion, ConPerfil, Visto } from './comun';
import { EVALUACION } from '../../consts';

interface Intento { id: string; preguntas: { id: string; pregunta: string; opciones: string[] }[] }
interface Nota { nota: number; aprobado: boolean; codigo: string | null; detalle: { id: string; acierto: boolean; porque: string; modulo?: { slug: string; titulo: string } }[] }

function Examen({ p, recargar }: { p: MiPerfil; recargar: () => Promise<void> }) {
  const [nombre, setNombre] = useState(p.nombre ?? '');
  const [intento, setIntento] = useState<Intento | null>(null);
  const [r, setR] = useState<Record<string, number>>({});
  const [nota, setNota] = useState<Nota | null>(null);
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const arriba = useRef<HTMLDivElement>(null);
  const subir = () => requestAnimationFrame(() => { arriba.current?.focus(); window.scrollTo(0, 0); });
  const faltan = p.modulos.filter((m) => !p.completados.includes(m.slug));

  const empezar = async () => {
    setError(''); setOcupado(true);
    try {
      if (nombre.trim() !== p.nombre) { await enviar('perfil', { nombre: nombre.trim() }); await recargar(); }
      setIntento(await leer<Intento>('evaluacion')); setR({}); setNota(null); subir();
    } catch (e) { setError(mensaje(e)); } finally { setOcupado(false); }
  };

  if (p.certificado && !nota) return <div><h1>Ya tienes tu certificado</h1><p className="mt-6"><Accion hacer={() => descargar(`certificado?codigo=${p.certificado!.codigo}`, `certificado-${p.certificado!.codigo}.pdf`)}>Descargar mi certificado</Accion></p></div>;
  if (faltan.length) return <div><h1>Antes, termina los módulos</h1><p className="mt-5">Te {faltan.length === 1 ? 'queda uno' : `quedan ${faltan.length}`}. El siguiente es <a href={`/aula/curso/${faltan[0].slug}`}>{faltan[0].titulo}</a>.</p></div>;

  if (nota && intento) return (
    <div ref={arriba} tabIndex={-1} className="outline-none">
      <p className="etiqueta">Resultado</p>
      {nota.aprobado && <div className="float-right ml-4"><Visto titulo="Aprobado" grande /></div>}
      <h1 className="mt-2">{nota.aprobado ? 'Aprobado' : 'Todavía no'}: {nota.nota} sobre 100</h1>
      {nota.aprobado && nota.codigo
        ? <><p className="mt-4">Tu certificado está emitido con el código {nota.codigo}.</p><p className="mt-5"><Accion hacer={() => descargar(`certificado?codigo=${nota.codigo}`, `certificado-${nota.codigo}.pdf`)}>Descargar mi certificado</Accion></p></>
        : <><p className="mt-4">Se aprueba con {EVALUACION.notaMinima}. Repasa lo que has fallado y repite cuando quieras: se sortean de nuevo.</p><button className="boton mt-5 w-full sm:w-auto" onClick={empezar} disabled={ocupado} aria-busy={ocupado}>Repetir la evaluación</button>{error && <p className="error mt-3" role="alert">{error}</p>}</>}
      <ol className="mt-10">{intento.preguntas.map((q) => { const d = nota.detalle.find((x) => x.id === q.id)!; return (
        <li key={q.id} className="max-w-none border-t border-linea py-4"><p className="flex items-start gap-3 font-bold">{d.acierto ? <Visto titulo="Acierto" /> : <span className="font-bold text-alerta">Fallo</span>}<span>{q.pregunta}</span></p>
          {!d.acierto && <><p className="mt-2"><s className="tachado">{q.opciones[r[q.id]]}</s></p><p className="mt-1">{d.porque} {d.modulo && <a href={`/aula/curso/${d.modulo.slug}`}>Repasar «{d.modulo.titulo}»</a>}</p></>}</li>); })}</ol>
    </div>
  );

  if (!intento) return (
    <form onSubmit={(e) => { e.preventDefault(); empezar(); }}>
      <h1>Evaluación final</h1>
      <p className="mt-4">Son {EVALUACION.preguntas} preguntas y se aprueba con {EVALUACION.notaMinima} sobre 100. Sin límite de tiempo ni de intentos.</p>
      <div className="mt-6 max-w-[440px]"><label htmlFor="nombre">Tu nombre y apellidos</label><p id="ay" className="text-grafito">Como quieres que salga en el certificado. Después no se puede cambiar.</p>
        <input id="nombre" className="mt-1" type="text" aria-describedby="ay" required minLength={3} maxLength={80} autoComplete="name" value={nombre} onChange={(e) => setNombre(e.target.value)} />
        <button className="boton mt-5 w-full sm:w-auto" disabled={ocupado} aria-busy={ocupado}>Empezar</button>{error && <p className="error mt-3" role="alert">{error}</p>}</div>
    </form>
  );

  const sin = intento.preguntas.filter((q) => r[q.id] === undefined).length;
  return (
    <form onSubmit={async (e) => {
      e.preventDefault(); setOcupado(true); setError('');
      try { setNota(await enviar<Nota>('evaluacion', { id: intento.id, respuestas: r })); subir(); } catch (x) { setError(mensaje(x)); } finally { setOcupado(false); }
    }}>
      <div ref={arriba} tabIndex={-1} className="outline-none"><h1>Evaluación final</h1><p className="mt-3">Una sola respuesta correcta en cada pregunta.</p></div>
      {intento.preguntas.map((q, n) => (
        <fieldset key={q.id} className="mt-10"><legend className="text-[length:var(--t-md)] font-bold"><span className="mr-2 text-azul">{n + 1}.</span>{q.pregunta}</legend>
          <div className="opciones mt-3">{q.opciones.map((o, i) => <label key={o} className="opcion"><input type="radio" required name={q.id} checked={r[q.id] === i} onChange={() => setR({ ...r, [q.id]: i })} />{o}</label>)}</div></fieldset>))}
      <div className="mt-10"><button className="boton w-full sm:w-auto" disabled={ocupado} aria-busy={ocupado}>{ocupado ? 'Corrigiendo…' : 'Entregar'}</button><p className="mt-2 text-grafito" aria-live="polite">{sin ? `Te faltan ${sin} por responder.` : 'Todo respondido.'}</p>{error && <p className="error mt-3" role="alert">{error}</p>}</div>
    </form>
  );
}
export default function Evaluacion() { return <ConPerfil>{(p, recargar) => <Examen p={p} recargar={recargar} />}</ConPerfil>; }
