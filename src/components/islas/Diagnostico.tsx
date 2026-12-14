import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { calcular, PREGUNTAS, type Respuestas } from '../../lib/diagnostico';
import { evento } from '../../lib/cliente/evento';
import { comprar } from '../../lib/cliente/comprar';
import { euros, planPorId } from '../../consts';
import { Avance } from './Avance';

export default function Diagnostico({ precios }: { precios: Record<string, number> }) {
  const [r, setR] = useState<Respuestas>({});
  const [paso, setPaso] = useState(0);
  const titulo = useRef<HTMLHeadingElement>(null);
  const movido = useRef(false);
  const tactil = useRef(false);
  const [haciaAtras, setHaciaAtras] = useState(false);

  useEffect(() => {
    evento('diagnostico_inicio');
    const v = new URLSearchParams(location.search).get('plantilla');
    if (PREGUNTAS[0].opciones.some((o) => o.v === v)) { setR({ plantilla: v! }); setPaso(1); history.replaceState(null, '', '/diagnostico'); }
  }, []);
  useLayoutEffect(() => { 
    const t = titulo.current;
    if (!movido.current || !t) return;
    t.focus({ preventScroll: true });
    if (t.getBoundingClientRect().top < 70) window.scrollTo({ top: 0, behavior: 'instant' }); // solo si la pregunta ha quedado arriba, fuera de la vista
  }, [paso]);
  const ir = (n: number) => { movido.current = true; tactil.current = false; setHaciaAtras(n < paso); if (n === PREGUNTAS.length) evento('diagnostico_fin', { nivel: calcular(r).nivel }); setPaso(n); };

  const total = PREGUNTAS.length;
  if (paso >= total) return <Resultado r={r} precios={precios} titulo={titulo} repetir={() => { setR({}); ir(0); }} />;

  const p = PREGUNTAS[paso];
  const valor = ([] as string[]).concat(r[p.id] ?? []);
  const elegir = (v: string) => {
    if (!p.varias) {
      setR({ ...r, [p.id]: v });
      // Con el dedo o el ratón se pasa sola a la siguiente; con teclado no, porque las flechas cambian la respuesta al moverse.
      if (tactil.current && paso < total - 1) { tactil.current = false; setTimeout(() => ir(paso + 1), 260); }
      return;
    }
    const solas = ['ninguna', 'nose'];
    const nuevas = valor.includes(v) ? valor.filter((x) => x !== v) : solas.includes(v) ? [v] : [...valor.filter((x) => !solas.includes(x)), v];
    setR({ ...r, [p.id]: nuevas });
  };
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (valor.length) ir(paso + 1); }}>
      <div className="mb-6">
        <p className="etiqueta">Pregunta {paso + 1} de {total}</p>
        <div className="mt-2"><Avance hecho={paso + 1} total={total + 1} etiqueta="Avance del diagnóstico" /></div>
      </div>
      <fieldset key={p.id} className={movido.current ? (haciaAtras ? 'entra entra--atras' : 'entra') : undefined}>
        <legend><h2 ref={titulo} tabIndex={-1} className="!text-[length:var(--t-xl)] outline-none">{p.texto}</h2></legend>
        {p.ayuda ? <p className="mt-2 text-grafito">{p.ayuda}</p> : paso === 0 && <p className="mt-2 text-grafito">Al tocar una respuesta pasas a la siguiente. Siempre puedes volver atrás.</p>}
        <div className="opciones mt-5">
          {p.opciones.map((o) => (
            <label key={o.v} className="opcion" onPointerDown={() => { tactil.current = true; }} onKeyDown={() => { tactil.current = false; }}>
              <input type={p.varias ? 'checkbox' : 'radio'} name={p.id} value={o.v} checked={valor.includes(o.v)} onChange={() => elegir(o.v)} />{o.t}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-7 flex flex-row-reverse gap-3 sm:justify-end">
        <button className="boton flex-1 sm:flex-none" type="submit" disabled={!valor.length} style={{ cursor: valor.length ? 'pointer' : 'not-allowed' }}>{paso === total - 1 ? 'Ver el resultado' : 'Siguiente'}</button>
        {paso > 0 && <button className="boton boton--secundario" type="button" onClick={() => ir(paso - 1)}>Atrás</button>}
      </div>
    </form>
  );
}

function Resultado({ r, precios, titulo, repetir }: { r: Respuestas; precios: Record<string, number>; titulo: React.RefObject<HTMLHeadingElement>; repetir: () => void }) {
  const d = calcular(r);
  const plan = d.plan && planPorId(d.plan);
  const [error, setError] = useState('');
  return (
    <div className="entra">
      <p className="etiqueta">Resultado</p>
      <h2 ref={titulo} tabIndex={-1} className="mt-1 outline-none">{d.titular}</h2>
      <p className="mt-3 text-[length:var(--t-md)]">{d.resumen}</p>
      {plan && d.faltas.length > 0 && (
        <div className="ficha mt-8 !border-2 !border-azul">
          <p className="etiqueta">Para vuestro tamaño</p>
          <p className="mt-1 text-[length:var(--t-lg)] font-bold leading-tight">{plan.nombre}, {euros(precios[plan.lookupKey])} al año más IVA</p>
          <p className="mt-1">Si sois {plan.plazas}, <strong>{euros(Math.round(precios[plan.lookupKey] / plan.plazas))} por persona y año</strong>.</p>
          <p className="mt-2">{d.motivoPlan} Incluye:</p>
          <ul className="mt-2 list-disc pl-5">{plan.puntos.map((x) => <li key={x}>{x}</li>)}</ul>
          <div className="mt-5 flex flex-wrap gap-3">
            <button className="boton w-full sm:w-auto" type="button" onClick={(e) => comprar(plan.id, 'diagnostico', e.currentTarget, setError)}>Comprar el {plan.nombre}</button>
            <a className="boton boton--secundario w-full sm:w-auto" href="/curso">Ver el curso antes</a>
          </div>
          {error && <p className="error mt-3" role="alert">{error}</p>}
        </div>
      )}
      {!d.plan && <p className="aviso mt-8">{d.motivoPlan} <a href="mailto:hola@alfabetizacionenia.com">hola@alfabetizacionenia.com</a></p>}
      {d.faltas.length > 0 && <>
        <h3 className="mt-12">Qué os falta, por orden</h3>
        <ol className="mt-4">{d.faltas.map((f, i) => (
          <li key={f.titulo} className="max-w-none border-t border-linea grid grid-cols-[40px_1fr] py-5 sm:grid-cols-[72px_1fr]">
            <span className="numeral" aria-hidden="true">{i + 1}</span>
            <div><p className="font-bold">{f.titulo}</p><p className="mt-1">{f.porque}</p><p className="mt-2"><span className="font-bold text-visto">Qué hacer:</span> {f.hacer}</p></div>
          </li>))}</ol>
      </>}
      {d.bien.length > 0 && <><h3 className="mt-10">Qué tenéis bien</h3><ul className="mt-3 grid gap-2">{d.bien.map((b) => <li key={b} className="border-l-4 border-visto pl-4">{b}</li>)}</ul></>}
      <Informe r={r} />
      <p className="mt-8"><button type="button" className="min-h-[44px] underline" onClick={repetir}>Repetir el diagnóstico</button></p>
      <p className="mt-2 text-[length:var(--t-xs)] text-grafito">Orienta, pero no es asesoramiento jurídico.</p>
    </div>
  );
}

function Informe({ r }: { r: Respuestas }) {
  const [estado, setEstado] = useState<'libre' | 'enviando' | 'hecho'>('libre');
  const [error, setError] = useState('');
  if (estado === 'hecho') return <p className="aviso aviso--ok entra mt-12" role="status">Enviado. Si no lo ves en un par de minutos, mira en el correo no deseado.</p>;
  return (
    <form className="mt-12 max-w-[640px] ficha bg-niebla" onSubmit={async (e) => {
      e.preventDefault(); setEstado('enviando'); setError('');
      const f = new FormData(e.currentTarget);
      try {
        const x = await fetch('/api/diagnostico', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ respuestas: r, email: f.get('email'), comercial: f.get('comercial') === 'on', web: f.get('web') }) });
        if (!x.ok) throw new Error((await x.json().catch(() => ({}))).error);
        setEstado('hecho');
      } catch (err) { setError((err instanceof Error && err.message) || 'No hemos podido enviarlo. Inténtalo de nuevo.'); setEstado('libre'); }
    }}>
      <h3>¿Te lo mandamos en PDF?</h3>
      <p className="mt-1">Solo si quieres guardarlo o enseñarlo. El resultado ya lo tienes aquí.</p>
      <label className="mt-4 block" htmlFor="email">Tu correo</label>
      <input className="mt-1" id="email" name="email" type="email" required autoComplete="email" />
      <div className="oculto-campo" aria-hidden="true"><label>No rellenes esto<input type="text" name="web" tabIndex={-1} autoComplete="off" /></label></div>
      <label className="mt-4 flex gap-3 font-normal"><input type="checkbox" name="comercial" className="mt-1 h-5 w-5 flex-none accent-[color:var(--azul)]" /><span>Quiero que además me escribáis con propuestas sobre formación en IA. Es opcional.</span></label>
      <button className="boton mt-5 w-full sm:w-auto" disabled={estado === 'enviando'} aria-busy={estado === 'enviando'}>{estado === 'enviando' ? 'Enviando…' : 'Enviarme el informe'}</button>
      {error && <p className="error mt-3" role="alert">{error}</p>}
      <p className="mt-4 text-[length:var(--t-xs)]">Usamos tu correo para enviarte el informe y guardamos tus respuestas con él. Más en <a href="/privacidad">privacidad</a>.</p>
    </form>
  );
}
