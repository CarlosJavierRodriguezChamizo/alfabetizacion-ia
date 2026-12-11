import { useEffect, useRef, useState } from 'react';
import { enviar, mensaje } from '../../lib/cliente/sesion';
import { Accion, Visto } from './comun';
import { Copiar } from './Copiar';

type Valor = string | number | number[];
interface Paso { tipo: 'peticion' | 'texto' | 'casillas' | 'eleccion'; id: string; pregunta: string; ayuda?: string; partes?: { id: string; titulo: string; ayuda: string; ejemplo: string }[]; opciones?: string[]; correcta?: number; porque?: string }
export interface DatosPractica { id: string; titulo: string; minutos: number; intro: string; material?: string; pasos: Paso[]; solucion?: string; respuestas: Record<string, Valor>; enviada: boolean }

const unir = (partes: string[]) => partes.map((t) => t.trim()).filter(Boolean).map((t) => (/[.!?:»]$/.test(t) ? t : `${t}.`)).join(' ');

/** Una práctica por pasos. Se guarda sola mientras se escribe; la solución llega del servidor al enviarla. */
export function Practica({ modulo, numero, datos, alEnviar }: { modulo: string; numero: number; datos: DatosPractica; alEnviar: (d: DatosPractica) => void }) {
  const [r, setR] = useState(datos.respuestas);
  const [guardado, setGuardado] = useState('');
  const pendiente = useRef<ReturnType<typeof setTimeout>>(), ultimo = useRef(r), solucion = useRef<HTMLDivElement>(null);
  const guardar = async () => {
    clearTimeout(pendiente.current); pendiente.current = undefined; setGuardado('Guardando…');
    try { await enviar('practica', { modulo, practica: datos.id, enviar: false, respuestas: ultimo.current }); setGuardado('Guardado.'); } catch (e) { setGuardado(`Sin guardar: ${mensaje(e)}`); }
  };
  const poner = (clave: string, v: Valor) => { ultimo.current = { ...ultimo.current, [clave]: v }; setR(ultimo.current); setGuardado(''); clearTimeout(pendiente.current); pendiente.current = setTimeout(guardar, 1500); };
  useEffect(() => { const salir = () => { if (document.visibilityState === 'hidden' && pendiente.current) guardar(); }; document.addEventListener('visibilitychange', salir); return () => { document.removeEventListener('visibilitychange', salir); if (pendiente.current) guardar(); }; }, []);
  const k = (p: string) => `${datos.id}-${p}`;
  const claves = datos.pasos.flatMap((s) => s.partes?.map((x) => `${s.id}-${x.id}`) ?? [s.id]);
  const faltan = claves.filter((c) => { const v = r[c]; return v === undefined || (typeof v === 'string' && v.trim().length < 3) || (Array.isArray(v) && !v.length); }).length;
  const corregibles = datos.pasos.filter((s) => s.correcta !== undefined), aciertos = corregibles.filter((s) => r[s.id] === s.correcta).length;

  return (
    <section className="ficha mt-6" aria-labelledby={k('t')}>
      <p className="etiqueta flex flex-wrap items-center gap-x-3">Práctica {numero} · {datos.minutos} min {datos.enviada && <span className="inline-flex items-center gap-2 font-bold text-visto"><Visto /> Enviada</span>}</p>
      <h3 id={k('t')} className="mt-1">{datos.titulo}</h3>
      <p className="mt-2">{datos.intro}</p>
      {datos.material && <blockquote className="mt-4 border-l-4 border-azul bg-niebla px-4 py-3">{datos.material}</blockquote>}
      <ol className="mt-6 grid gap-8">{datos.pasos.map((s, i) => {
        const ayuda = s.ayuda && <p id={k(`${s.id}-a`)} className="etiqueta mt-1">{s.ayuda}</p>;
        if (s.tipo === 'peticion') {
          const entera = unir(s.partes!.map((x) => String(r[`${s.id}-${x.id}`] ?? '')));
          return <li key={s.id} className="max-w-none"><p className="font-bold">{i + 1}. {s.pregunta}</p>{ayuda}
            <div className="mt-4 grid gap-5">{s.partes!.map((x) => { const c = `${s.id}-${x.id}`; return <div key={c}>
              <label htmlFor={k(c)}>{x.titulo}</label><p id={k(`${c}-a`)} className="etiqueta">{x.ayuda} Por ejemplo: «{x.ejemplo}»</p>
              <textarea id={k(c)} className="mt-1 block" rows={2} maxLength={1500} aria-describedby={k(`${c}-a`)} value={String(r[c] ?? '')} onInput={(e) => poner(c, e.currentTarget.value)} /></div>; })}</div>
            <div className="mt-5 border-l-4 border-azul bg-niebla px-4 py-3"><p className="etiqueta">Tu petición entera</p><p className="mt-1 whitespace-pre-wrap break-words" data-peticion>{entera || 'Aquí se irá montando mientras escribes.'}</p></div>
            <div className="mt-3"><Copiar texto={entera} disabled={!entera}>Copiar la petición</Copiar></div></li>;
        }
        if (s.tipo === 'texto') return <li key={s.id} className="max-w-none"><label htmlFor={k(s.id)}>{i + 1}. {s.pregunta}</label>{ayuda}<textarea id={k(s.id)} className="mt-2 block" rows={2} maxLength={1500} aria-describedby={s.ayuda && k(`${s.id}-a`)} value={String(r[s.id] ?? '')} onInput={(e) => poner(s.id, e.currentTarget.value)} /></li>;
        const varias = s.tipo === 'casillas', marcadas = (r[s.id] as number[] | undefined) ?? [];
        return <li key={s.id} className="max-w-none"><fieldset aria-describedby={s.ayuda && k(`${s.id}-a`)}><legend className="font-bold">{i + 1}. {s.pregunta}</legend>{ayuda}
          <div className={`opciones mt-3 ${s.opciones!.length === 3 ? 'sm:grid-cols-3' : ''}`}>{s.opciones!.map((o, n) => <label key={o} className="opcion"><input type={varias ? 'checkbox' : 'radio'} name={k(s.id)} checked={varias ? marcadas.includes(n) : r[s.id] === n} onChange={(e) => poner(s.id, varias ? (e.currentTarget.checked ? [...marcadas, n] : marcadas.filter((x) => x !== n)) : n)} />{o}</label>)}</div></fieldset>
          {s.correcta !== undefined && <p className={`aviso mt-3 ${r[s.id] === s.correcta ? 'aviso--ok' : 'aviso--atencion'}`}><strong>{r[s.id] === s.correcta ? 'Coincidimos.' : `Nosotros diríamos: «${s.opciones![s.correcta].replace(/«/g, '“').replace(/»/g, '”')}».`}</strong> {s.porque}</p>}</li>;
      })}</ol>
      <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2">
        {!datos.enviada && <Accion hacer={async () => {
          if (faltan) throw new Error(faltan === 1 ? 'Te falta contestar un paso.' : `Te faltan ${faltan} respuestas.`);
          clearTimeout(pendiente.current); pendiente.current = undefined;
          alEnviar(await enviar<DatosPractica>('practica', { modulo, practica: datos.id, enviar: true, respuestas: ultimo.current }));
          setGuardado(''); setTimeout(() => solucion.current?.focus(), 50);
        }}>Enviar y ver la solución</Accion>}
        <span role="status" className="etiqueta">{guardado}</span>
      </div>
      {datos.solucion && <div ref={solucion} tabIndex={-1} className="mt-7 border-t-4 border-visto bg-niebla px-5 py-5">
        <p className="font-bold text-visto">Solución comentada{corregibles.length > 0 && ` · ${aciertos} de ${corregibles.length} como nosotros`}</p>
        <div className="prosa mt-3" dangerouslySetInnerHTML={{ __html: datos.solucion }} /></div>}
    </section>
  );
}
