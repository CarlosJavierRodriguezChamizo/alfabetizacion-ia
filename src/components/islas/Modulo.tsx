import { useEffect, useState } from 'react';
import { enviar, leer, mensaje, type MiPerfil } from '../../lib/cliente/sesion';
import { Avance } from './Avance';
import { Accion, ConPerfil, Visto } from './comun';
import { Practica, type DatosPractica } from './Practica';
import { Videos, type Video } from './Videos';

interface Datos { slug: string; titulo: string; duracion_min: number; objetivos: string[]; fuentes: string[]; version: string; html: string; practicas?: DatosPractica[]; videos?: Video[]; minutos?: { videos: number; lectura: number; practicas: number } }

function Contenido({ p }: { p: MiPerfil }) {
  const slug = location.pathname.split('/').filter(Boolean).pop()!;
  // Un módulo del curso principal o de un curso de herramientas (ChatGPT, Claude, Copilot)
  const curso = p.cursos.find((c) => c.modulos.some((m) => m.slug === slug));
  const lista = curso ? curso.modulos : p.modulos, i = lista.findIndex((m) => m.slug === slug);
  const hechos = lista.filter((m) => p.completados.includes(m.slug)).length;
  const [m, setM] = useState<Datos | null>(null);
  const [error, setError] = useState('');
  const [recien, setRecien] = useState(false);
  useEffect(() => { leer<Datos>(`modulo?slug=${encodeURIComponent(slug)}`).then((d) => { setM(d); document.title = `${d.titulo} | Alfabetización en IA`; }, (e) => setError(mensaje(e))); }, [slug]);
  if (error) return <div className="aviso aviso--atencion" role="alert">{error} <a href="/aula">Volver al aula</a></div>;
  if (!m) return <p className="etiqueta" role="status">Abriendo el módulo…</p>;
  const hecho = p.completados.includes(slug), siguiente = lista[i + 1];
  const destino = siguiente ? `/aula/curso/${siguiente.slug}` : curso ? `/aula?curso=${curso.id}` : '/aula/evaluacion';
  const final = siguiente ? 'Ir al siguiente' : curso ? 'Volver al curso' : 'Ir a la evaluación';
  const cartel = curso ? `/capturas/${curso.id}/cartel.webp` : `/ilustraciones/cartel/modulo-${i + 1}-1120.avif`, faltan = m.practicas?.filter((x) => !x.enviada).length ?? 0;
  const terminar = async () => { await enviar('progreso', { modulo: slug }); setRecien(true); setTimeout(() => { location.href = destino; }, 700); };
  return (
    <article>
      <p className="etiqueta"><a href="/aula">Aula</a> · {curso ? <a href={`/aula?curso=${curso.id}`}>{curso.titulo}</a> : <a href="/aula?curso=alfabetizacion">Alfabetización en IA</a>} · Módulo {i + 1} de {lista.length} · {m.duracion_min} min</p>
      <div className="mt-3"><Avance hecho={hechos} total={lista.length} desde={Math.max(0, hechos - 1)} etiqueta="Avance del curso" /></div>
      <h1 className="mt-5">{m.titulo}</h1>
      {!m.videos && !curso && <img src={`/ilustraciones/cartel/modulo-${i + 1}-1120.avif`} srcSet={[480, 760, 1120].map((w) => `/ilustraciones/cartel/modulo-${i + 1}-${w}.avif ${w}w`).join(', ')} sizes="(min-width: 880px) 820px, 100vw" alt="" width={1120} height={840} className="mt-6 aspect-[3/2] h-auto w-full rounded-md object-cover object-top" />}
      <div className="mt-6 border-l-4 border-azul pl-5"><p className="font-bold">Al terminar sabrás:</p><ul className="mt-2 grid gap-2">{m.objetivos.map((o) => <li key={o}>{o}</li>)}</ul></div>
      {m.videos && <section className="mt-10" aria-labelledby="mira"><h2 id="mira">Mira</h2><p className="etiqueta mb-4 mt-1">{m.videos.length} vídeos cortos{m.minutos && ` · ${m.minutos.videos} min`}</p><Videos videos={m.videos} cartel={cartel} /></section>}
      {m.videos && <div className="mt-14"><h2>Lee</h2><p className="etiqueta mt-1">Para consultar cuando lo necesites{m.minutos && ` · ${m.minutos.lectura} min`}</p></div>}
      {/* HTML propio, compilado desde src/content/curso por scripts/generar.mjs */}
      <div className="prosa mt-8" dangerouslySetInnerHTML={{ __html: m.html }} />
      {m.practicas && <section className="mt-14" aria-labelledby="practica"><h2 id="practica">Practica</h2><p className="etiqueta mt-1">{m.practicas.length} prácticas{m.minutos && ` · ${m.minutos.practicas} min`}</p>
        <p className="aviso mt-4">No escribas nombres ni datos de nadie. Tu empresa ve que has hecho el módulo, no lo que escribes aquí.</p>
        {m.practicas.map((x, n) => <Practica key={x.id} modulo={slug} numero={n + 1} datos={x} alEnviar={(d) => setM({ ...m, practicas: m.practicas!.map((y) => (y.id === d.id ? d : y)) })} />)}
        {!curso && <p className="mt-6">¿Quieres más peticiones como estas? Están en la <a href="/aula/biblioteca">biblioteca de tu puesto</a>.</p>}</section>}
      <div className="mt-12 border-t border-linea pt-6" data-tarea-principal>
        {recien ? <p className="flex items-center gap-3 text-[length:var(--t-md)] font-bold text-visto" role="status"><Visto /> Módulo hecho</p> : hecho ? <p className="flex items-center gap-3"><Visto /> Ya lo tienes hecho. <a href={destino}>{final}</a></p>
          : m.practicas && faltan ? <p>{faltan === 1 ? 'Te falta enviar una práctica' : `Te falta enviar ${faltan} prácticas`} para terminar el módulo.</p>
          : m.practicas ? <Accion hacer={terminar}>Terminar el módulo y seguir</Accion>
          : <><p>¿Has leído el módulo y has hecho las prácticas?</p><div className="mt-3"><Accion hacer={terminar}>Sí, marcar como hecho y seguir</Accion></div></>}
      </div>
      <details className="mt-10"><summary className="min-h-[44px] cursor-pointer">Fuentes de este módulo (versión {m.version})</summary><ul className="mt-2">{m.fuentes.map((f) => <li key={f} className="break-words"><a href={f} target="_blank" rel="noopener">{f}</a></li>)}</ul></details>
    </article>
  );
}
export default function Modulo() { return <ConPerfil>{(p) => <Contenido p={p} />}</ConPerfil>; }
