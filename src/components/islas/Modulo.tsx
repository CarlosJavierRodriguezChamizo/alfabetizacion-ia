import { useEffect, useState } from 'react';
import { enviar, leer, mensaje, type MiPerfil } from '../../lib/cliente/sesion';
import { Avance } from './Avance';
import { Accion, ConPerfil, Visto } from './comun';

interface Datos { slug: string; titulo: string; duracion_min: number; objetivos: string[]; fuentes: string[]; version: string; html: string }

function Contenido({ p }: { p: MiPerfil }) {
  const slug = location.pathname.split('/').filter(Boolean).pop()!;
  const i = p.modulos.findIndex((m) => m.slug === slug);
  const [m, setM] = useState<Datos | null>(null);
  const [error, setError] = useState('');
  const [recien, setRecien] = useState(false);
  useEffect(() => { leer<Datos>(`modulo?slug=${encodeURIComponent(slug)}`).then((d) => { setM(d); document.title = `${d.titulo} | Alfabetización en IA`; }, (e) => setError(mensaje(e))); }, [slug]);
  if (error) return <div className="aviso aviso--atencion" role="alert">{error} <a href="/aula">Volver al aula</a></div>;
  if (!m) return <p className="etiqueta" role="status">Abriendo el módulo…</p>;
  const hecho = p.completados.includes(slug), siguiente = p.modulos[i + 1];
  const destino = siguiente ? `/aula/curso/${siguiente.slug}` : '/aula/evaluacion';
  return (
    <article>
      <p className="etiqueta"><a href="/aula">Aula</a> · Módulo {i + 1} de {p.modulos.length} · {m.duracion_min} min</p>
      <div className="mt-3"><Avance hecho={p.completados.length} total={p.modulos.length} desde={Math.max(0, p.completados.length - 1)} etiqueta="Avance del curso" /></div>
      <h1 className="mt-5">{m.titulo}</h1>
      <img src={`/ilustraciones/cartel/modulo-${i + 1}-1120.avif`} srcSet={[480, 760, 1120].map((w) => `/ilustraciones/cartel/modulo-${i + 1}-${w}.avif ${w}w`).join(', ')} sizes="(min-width: 880px) 820px, 100vw" alt="" width={1120} height={840} className="mt-6 aspect-[3/2] h-auto w-full rounded-md object-cover object-top" />
      <div className="mt-6 border-l-4 border-azul pl-5"><p className="font-bold">Al terminar sabrás:</p><ul className="mt-2 grid gap-2">{m.objetivos.map((o) => <li key={o}>{o}</li>)}</ul></div>
      {/* HTML propio, compilado desde src/content/curso por scripts/generar.mjs */}
      <div className="prosa mt-8" dangerouslySetInnerHTML={{ __html: m.html }} />
      <div className="mt-12 border-t border-linea pt-6" data-tarea-principal>
        {recien ? <p className="flex items-center gap-3 text-[length:var(--t-md)] font-bold text-visto" role="status"><Visto /> Módulo hecho</p> : hecho ? <p className="flex items-center gap-3"><Visto /> Ya lo tienes hecho. <a href={destino}>{siguiente ? 'Ir al siguiente' : 'Ir a la evaluación'}</a></p>
          : <><p>¿Has leído el módulo y has hecho las prácticas?</p><div className="mt-3"><Accion hacer={async () => { await enviar('progreso', { modulo: slug }); setRecien(true); setTimeout(() => { location.href = destino; }, 700); }}>Sí, marcar como hecho y seguir</Accion></div></>}
      </div>
      <details className="mt-10"><summary className="min-h-[44px] cursor-pointer">Fuentes de este módulo (versión {m.version})</summary><ul className="mt-2">{m.fuentes.map((f) => <li key={f} className="break-words"><a href={f} target="_blank" rel="noopener">{f}</a></li>)}</ul></details>
    </article>
  );
}
export default function Modulo() { return <ConPerfil>{(p) => <Contenido p={p} />}</ConPerfil>; }
