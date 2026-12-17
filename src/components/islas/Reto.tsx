import { useLayoutEffect, useRef, useState } from 'react';
import { CASOS, CLAVE_RESULTADO, calcularReto, type Caso, type Respuestas, type Verdad } from '../../lib/reto';
import { evento } from '../../lib/cliente/evento';
import { ga } from '../../lib/cliente/ga';
import { Avance } from './Avance';

/** Reto «¿Real o falso?»: diez casos, uno por pantalla, con la explicación al responder.
 *  Al final pide el correo (decisión del propietario, 17-12-2026) y lleva a /reto/resultado. */
export default function Reto() {
  const [paso, setPaso] = useState(-1); // -1 = portada, CASOS.length = correo
  const [r, setR] = useState<Respuestas>({});
  const titulo = useRef<HTMLHeadingElement>(null);
  const movido = useRef(false);

  useLayoutEffect(() => {
    const t = titulo.current;
    if (!movido.current || !t) return;
    t.focus({ preventScroll: true });
    if (t.getBoundingClientRect().top < 70) t.scrollIntoView({ block: 'start' });
  }, [paso]);

  const ir = (n: number) => {
    movido.current = true;
    if (n === CASOS.length) { ga('reto_correo_vista', { reto_puntos: calcularReto(r).puntos }); evento('reto_fin'); }
    setPaso(n);
  };

  if (paso < 0) return (
    <div>
      <ul className="grid gap-2 sm:grid-cols-3 sm:gap-4">
        {['10 casos: mensajes, correos, fotos, un audio y un vídeo', 'Unos 4 minutos, con la explicación de cada uno', 'Al final, tu resultado y qué hacer en tu empresa'].map((t) => <li key={t} className="border-l-4 border-azul pl-3">{t}</li>)}
      </ul>
      <button type="button" className="boton mt-7 w-full sm:w-auto" onClick={() => { ga('reto_inicio'); evento('reto_inicio'); ir(0); }}>Empezar el reto</button>
      <p className="mt-4 text-[length:var(--t-xs)] text-grafito">Algunas piezas están hechas con IA a propósito. Te decimos cuáles al responder.</p>
    </div>
  );

  if (paso === CASOS.length) return <Correo r={r} titulo={titulo} />;

  const c = CASOS[paso];
  return <Pantalla key={c.id} caso={c} paso={paso} titulo={titulo} animar={movido.current}
    responder={(v) => { setR({ ...r, [c.id]: v }); ga('reto_respuesta', { reto_paso: paso + 1, reto_caso: c.id, reto_acierto: v === c.verdad ? 'si' : 'no' }); }}
    siguiente={() => ir(paso + 1)} elegida={r[c.id]} />;
}

function Pantalla({ caso: c, paso, titulo, animar, responder, siguiente, elegida }: {
  caso: Caso; paso: number; titulo: React.RefObject<HTMLHeadingElement>; animar: boolean;
  responder: (v: Verdad) => void; siguiente: () => void; elegida?: Verdad;
}) {
  const acierto = elegida === c.verdad;
  const sigue = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => { if (elegida) sigue.current?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }, [elegida]);
  const ultima = paso === CASOS.length - 1;
  return (
    <div className={animar ? 'entra' : undefined}>
      <p className="etiqueta">Caso {paso + 1} de {CASOS.length}</p>
      <div className="mt-2"><Avance hecho={paso + (elegida ? 1 : 0)} total={CASOS.length} etiqueta="Avance del reto" /></div>
      <h2 ref={titulo} tabIndex={-1} className="mt-6 !text-[length:var(--t-lg)] outline-none">{c.contexto}</h2>
      <div className="mt-5"><Pieza caso={c} /></div>
      <p className="mt-6 font-bold" id={`p-${c.id}`}>¿Qué es?</p>
      <div className="mt-2 grid grid-cols-2 gap-3" role="group" aria-labelledby={`p-${c.id}`}>
        {([['real', c.si], ['falso', c.no]] as const).map(([v, t]) => (
          <button key={v} type="button" className="opcion reto-opcion justify-center font-bold" aria-pressed={elegida === v} disabled={!!elegida}
            data-estado={elegida ? (v === c.verdad ? 'bien' : elegida === v ? 'mal' : undefined) : undefined}
            onClick={() => responder(v)}>{t}</button>
        ))}
      </div>
      {elegida && (
        <div className={`aviso entra mt-6 ${acierto ? 'aviso--ok' : 'aviso--atencion'}`} role="status">
          <p className="font-bold">{acierto ? 'Has acertado.' : 'Esta vez no.'}</p>
          <p className="mt-1">{c.explica}</p>
          <p className="mt-3"><span className="font-bold text-visto">Qué hacer:</span> {c.hacer}</p>
        </div>
      )}
      {elegida && <button ref={sigue} type="button" className="boton mt-6 w-full sm:w-auto" onClick={siguiente}>{ultima ? 'Ver mi resultado' : 'Siguiente caso'}</button>}
    </div>
  );
}

/** La pieza que se juzga: se dibuja en HTML (mensajes, correos, factura) o se carga (foto, audio, vídeo). */
function Pieza({ caso: c }: { caso: Caso }) {
  const play = () => ga('reto_reproducir', { reto_caso: c.id });
  switch (c.tipo) {
    case 'sms': return (
      <div className="reto-movil">
        <p className="text-center text-[length:var(--t-xs)] font-bold">{c.remitente}</p>
        <p className="reto-burbuja mt-3">{c.texto}</p>
      </div>);
    case 'whatsapp': return (
      <div className="reto-movil">
        <p className="text-center text-[length:var(--t-xs)] font-bold">{c.contacto}</p>
        <p className="text-center text-[length:var(--t-xs)] text-grafito">No está en tus contactos</p>
        {c.mensajes.map((m) => <p key={m} className="reto-burbuja mt-2">{m}</p>)}
      </div>);
    case 'correo': return (
      <div className="documento max-w-[620px] p-5 sm:p-7">
        <dl className="grid grid-cols-[64px_1fr] gap-y-1 border-b border-linea pb-3 text-[length:var(--t-xs)]">
          <dt className="text-grafito">De</dt><dd><strong>{c.de}</strong> &lt;{c.direccion}&gt;</dd>
          <dt className="text-grafito">Asunto</dt><dd>{c.asunto}</dd>
        </dl>
        {c.cuerpo.map((p) => <p key={p} className="mt-3 whitespace-pre-line">{p}</p>)}
      </div>);
    case 'factura': return (
      <div className="documento max-w-[620px] p-5 sm:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-linea pb-3"><p className="font-bold">{c.emisor}</p><p className="text-[length:var(--t-xs)] text-grafito">Factura {c.numero}</p></div>
        <dl className="mt-3 grid grid-cols-[110px_1fr] gap-y-2">
          <dt className="text-grafito">Concepto</dt><dd>{c.concepto}</dd>
          <dt className="text-grafito">Total</dt><dd className="font-bold">{c.importe}</dd>
          <dt className="text-grafito">Pagar en</dt><dd className="break-words">{c.iban}</dd>
        </dl>
      </div>);
    case 'foto': return (
      <figure className="max-w-[480px]">
        <picture>
          <source type="image/avif" srcSet={`${c.src}.avif`} />
          <img src={`${c.src}.webp`} width={c.ancho} height={c.alto} alt={c.alt} className="h-auto w-full rounded-md" decoding="async" />
        </picture>
        {c.credito && <figcaption className="sr-only">{c.credito}</figcaption>}
      </figure>);
    case 'audio': return (
      <div className="ficha max-w-[620px] bg-niebla">
        <p className="text-[length:var(--t-xs)] font-bold">Audio de WhatsApp · 0:12</p>
        <audio className="mt-3 w-full" controls preload="none" src={c.src} onPlay={play}>Tu navegador no reproduce audio.</audio>
        <details className="mt-3"><summary className="min-h-[44px] cursor-pointer">Leer lo que dice</summary><p className="mt-2">«{c.transcripcion}»</p></details>
      </div>);
    case 'video': return (
      <div className="max-w-[720px]">
        <video className="w-full rounded-md bg-tinta" controls playsInline preload="none" poster={c.poster} width={960} height={542} onPlay={play}>
          <source src={c.src} type="video/mp4" />Tu navegador no reproduce vídeo.
        </video>
        <details className="mt-3"><summary className="min-h-[44px] cursor-pointer">Leer lo que dice</summary><p className="mt-2">«{c.transcripcion}»</p></details>
      </div>);
  }
}

function Correo({ r, titulo }: { r: Respuestas; titulo: React.RefObject<HTMLHeadingElement> }) {
  const [estado, setEstado] = useState<'libre' | 'enviando'>('libre');
  const [error, setError] = useState('');
  return (
    <form className="entra" onSubmit={async (e) => {
      e.preventDefault(); setEstado('enviando'); setError('');
      const f = new FormData(e.currentTarget);
      try {
        const x = await fetch('/api/reto', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ respuestas: r, email: f.get('email'), comercial: f.get('comercial') === 'on', web: f.get('web') }) });
        if (!x.ok) throw new Error((await x.json().catch(() => ({}))).error);
        const d = calcularReto(r);
        try { sessionStorage.setItem(CLAVE_RESULTADO, JSON.stringify({ ...d, fecha: Date.now() })); } catch { /* sin almacenamiento, la página de resultado lo dice */ }
        ga('reto_lead', { reto_puntos: d.puntos, reto_nivel: d.nivel }, () => { location.href = '/reto/resultado'; });
      } catch (err) { setError((err instanceof Error && err.message) || 'No hemos podido enviarlo. Inténtalo de nuevo.'); setEstado('libre'); }
    }}>
      <Avance hecho={CASOS.length} total={CASOS.length} etiqueta="Avance del reto" />
      <h2 ref={titulo} tabIndex={-1} className="mt-6 outline-none">Ya está. ¿A qué correo te mandamos tu resultado?</h2>
      <p className="mt-2">Lo ves al momento en la página siguiente y te llega una copia para guardarla o enseñársela a tu equipo.</p>
      <div className="ficha mt-6 max-w-[640px] bg-niebla">
        <label className="block" htmlFor="email">Tu correo</label>
        <input className="mt-1" id="email" name="email" type="email" required autoComplete="email" inputMode="email" />
        <div className="oculto-campo" aria-hidden="true"><label>No rellenes esto<input type="text" name="web" tabIndex={-1} autoComplete="off" /></label></div>
        <label className="mt-4 flex gap-3 font-normal"><input type="checkbox" name="comercial" className="mt-1 h-5 w-5 flex-none accent-[color:var(--azul)]" /><span>Quiero que además me escribáis con consejos y propuestas sobre formación en IA. Es opcional.</span></label>
        <button className="boton mt-5 w-full sm:w-auto" disabled={estado === 'enviando'} aria-busy={estado === 'enviando'}>{estado === 'enviando' ? 'Enviando…' : 'Ver mi resultado'}</button>
        {error && <p className="error mt-3" role="alert">{error}</p>}
        <p className="mt-4 text-[length:var(--t-xs)]">Usamos tu correo para enviarte el resultado y guardamos tus aciertos con él. Más en <a href="/privacidad">privacidad</a>.</p>
      </div>
    </form>
  );
}
