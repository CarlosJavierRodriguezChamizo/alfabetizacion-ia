import { useEffect, useState, type ReactNode } from 'react';
import { descargar, enviar, fecha, type MiPerfil } from '../../lib/cliente/sesion';
import { Avance } from './Avance';
import { Accion, ConPerfil, salir, Visto } from './comun';
import { ITINERARIOS, type Itinerario } from '../../consts';

const minutos = (c: MiPerfil['cursos'][number]) => c.modulos.reduce((a, m) => a + m.duracion_min, 0);

/** Imagen destacada de un curso: ilustración de la casa (scripts/ilustraciones.json), en AVIF. */
const Portada = ({ nombre, ancho = 760, className = '' }: { nombre: string; ancho?: number; className?: string }) => (
  <img src={`/ilustraciones/cartel/${nombre}-${ancho}.avif`} srcSet={`/ilustraciones/cartel/${nombre}-480.avif 480w, /ilustraciones/cartel/${nombre}-760.avif 760w, /ilustraciones/cartel/${nombre}-1120.avif 1120w`} sizes="(min-width: 880px) 400px, 100vw" alt="" width={ancho} height={ancho * 3 / 4} loading="lazy" className={`aspect-[4/3] h-auto w-full object-cover ${className}`} />
);

/** Tarjeta de un curso en la portada del aula. Todas iguales; el curso de alfabetización va primero y señalado. */
function Tarjeta({ href, imagen, meta, titulo, descripcion, hechos, total, accion, principal }: { href: string; imagen: string; meta: string; titulo: string; descripcion: string; hechos: number; total: number; accion: ReactNode; principal?: boolean }) {
  return (
    <article className={`flex flex-col overflow-hidden rounded-lg bg-blanco ${principal ? 'border-2 border-azul' : 'border border-linea'}`}>
      {principal && <p className="max-w-none bg-azul-claro px-5 py-2 font-bold text-tinta">Curso principal · da el certificado</p>}
      <a href={href} tabIndex={-1} aria-hidden="true"><Portada nombre={imagen} /></a>
      <div className="flex flex-1 flex-col p-5">
        <p className="etiqueta">{meta}</p>
        <h2 className="mt-1 text-xl"><a href={href} className="text-tinta no-underline hover:underline">{titulo}</a></h2>
        <p className="mt-2 line-clamp-3 text-grafito">{descripcion}</p>
        <div className="mt-auto pt-5">
          <Avance hecho={hechos} total={total} etiqueta={`Avance de ${titulo}`} />
          <p className="etiqueta mt-1">{hechos === total ? 'Terminado' : `${hechos} de ${total} módulos`}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">{accion}<a href={href}>Ver los módulos</a></div>
        </div>
      </div>
    </article>
  );
}

/** Vista de un curso práctico (/aula?curso=<id>): sus módulos, su avance y, al terminarlo, la constancia. */
function CursoHerramienta({ p, c, recargar }: { p: MiPerfil; c: MiPerfil['cursos'][number]; recargar: () => Promise<void> }) {
  const [nombre, setNombre] = useState(p.nombre ?? '');
  const hechos = c.modulos.filter((m) => p.completados.includes(m.slug)).length, terminado = hechos === c.modulos.length;
  const siguiente = c.modulos.find((m) => !p.completados.includes(m.slug));
  useEffect(() => { document.title = `${c.titulo} | Alfabetización en IA`; }, [c.titulo]);
  const constancia = async () => { if (!p.nombre) { await enviar('perfil', { nombre: nombre.trim() }); await recargar(); } await descargar(`certificado?constancia=${c.id}`, `constancia-${c.id}.pdf`); };
  return (
    <section aria-labelledby={`t-${c.id}`}>
      <p className="etiqueta"><a href="/aula">Aula</a> · Cursos prácticos · {c.herramienta} · Nivel {c.nivel} · {minutos(c)} min</p>
      <h1 id={`t-${c.id}`} className="mt-2">{c.titulo}</h1>
      <p className="mt-2 text-grafito">{c.descripcion}</p>
      <Portada nombre={`curso-${c.id}`} ancho={1120} className="mt-6 rounded-lg" />
      <div className="mt-6"><Avance hecho={hechos} total={c.modulos.length} etiqueta={`Avance de ${c.titulo}`} /></div>
      <div className="mt-6 flex flex-wrap items-end gap-3">
        {terminado ? <>
          {!p.nombre && <div className="max-w-[360px]"><label htmlFor={`n-${c.id}`}>Tu nombre y apellidos, para la constancia</label><input id={`n-${c.id}`} className="mt-1" type="text" minLength={3} maxLength={80} autoComplete="name" value={nombre} onChange={(e) => setNombre(e.target.value)} /></div>}
          <Accion hacer={constancia}>Descargar la constancia</Accion>
        </> : p.licencia && siguiente && <a className="boton w-full sm:w-auto" href={`/aula/curso/${siguiente.slug}`}>{hechos ? 'Seguir con' : 'Empezar por'} el módulo {Number(siguiente.numero)}</a>}
      </div>
      {terminado && <p className="mt-2 text-grafito">La constancia acredita que has terminado este curso. No es el certificado de alfabetización en IA.</p>}
      <ol className="mt-8 border-t border-linea">{c.modulos.map((m) => (
        <li key={m.slug} className="max-w-none border-b border-linea"><a href={`/aula/curso/${m.slug}`} className="flex min-h-[56px] items-center gap-4 py-2 no-underline text-tinta hover:bg-niebla"><span className="flex-1 font-bold">{Number(m.numero)}. {m.titulo}<span className="etiqueta block font-normal">{m.duracion_min} min</span></span>{p.completados.includes(m.slug) && <Visto titulo="Completado" />}</a></li>
      ))}</ol>
      <p className="mt-10"><a href="/aula">Volver al aula</a></p>
    </section>
  );
}

export default function Aula() {
  return <ConPerfil>{(p, recargar) => {
    const ver = new URLSearchParams(location.search).get('curso');
    const elegido = p.cursos.find((c) => c.id === ver);
    if (elegido) return <CursoHerramienta p={p} c={elegido} recargar={recargar} />;
    const siguiente = p.modulos.find((m) => !p.completados.includes(m.slug));
    const hechos = p.modulos.filter((m) => p.completados.includes(m.slug)).length;
    const accionPrincipal = p.certificado ? <Accion hacer={() => descargar(`certificado?codigo=${p.certificado!.codigo}`, `certificado-${p.certificado!.codigo}.pdf`)}>Descargar mi certificado</Accion>
      : p.licencia ? (siguiente ? <a className="boton w-full sm:w-auto" href={`/aula/curso/${siguiente.slug}`}>{hechos ? 'Seguir con' : 'Empezar por'} el módulo {Number(siguiente.numero)}</a> : <a className="boton w-full sm:w-auto" href="/aula/evaluacion">Hacer la evaluación</a>) : null;
    if (ver === 'alfabetizacion') return (
      <section aria-labelledby="t-alfabetizacion">
        <p className="etiqueta"><a href="/aula">Aula</a> · Curso principal · Itinerario {ITINERARIOS[p.itinerario as Itinerario]}</p>
        <h1 id="t-alfabetizacion" className="mt-2">Alfabetización en IA</h1>
        <p className="mt-2 text-grafito">El curso que da el certificado: ocho módulos con casos de tu puesto y una evaluación final.</p>
        <Portada nombre="equipo" ancho={1120} className="mt-6 rounded-lg" />
        <div className="mt-6"><Avance hecho={hechos} total={p.modulos.length} etiqueta="Avance del curso" /></div>
        <p className="etiqueta mt-1">{hechos} de {p.modulos.length} módulos</p>
        <div className="mt-6 flex flex-wrap gap-3">{accionPrincipal}</div>
        {p.certificado && <p className="mt-4">Emitido el {fecha(p.certificado.fecha)}. Cualquiera puede comprobarlo en <a href={`/certificado/${p.certificado.codigo}`}>alfabetizacionenia.com/certificado/{p.certificado.codigo}</a>.</p>}
        <ol className="mt-8 border-t border-linea">{p.modulos.map((m) => {
          const hecho = p.completados.includes(m.slug);
          return <li key={m.slug} className="max-w-none border-b border-linea"><a href={`/aula/curso/${m.slug}`} className="flex min-h-[64px] items-center gap-4 py-3 no-underline text-tinta hover:bg-niebla"><img src={`/ilustraciones/cartel/modulo-${Number(m.numero)}-480.avif`} alt="" width={96} height={72} loading="lazy" className="h-[60px] w-20 flex-none rounded object-cover sm:h-[72px] sm:w-24" /><span className="flex-1 font-bold">{Number(m.numero)}. {m.titulo}<span className="etiqueta block font-normal">{m.duracion_min} min</span></span>{hecho && <Visto titulo="Completado" />}</a></li>;
        })}</ol>
        <p className="mt-10"><a href="/aula">Volver al aula</a></p>
      </section>
    );
    return (
      <div>
        <p className="etiqueta">{p.empresa.razon_social} · Itinerario {ITINERARIOS[p.itinerario as Itinerario]}</p>
        <h1 className="mt-2">Tu aula</h1>
        {!p.licencia && <p className="aviso aviso--atencion mt-6">La licencia de tu empresa no está activa, así que los módulos están cerrados. {p.rol === 'alumno' ? 'Habla con quien la administra.' : <a href="/precios">Renovar</a>}</p>}
        {p.rol !== 'alumno' && <div className="mt-6 flex flex-wrap gap-3">
          <a className="boton boton--secundario w-full sm:w-auto" href="/aula/empresa">Gestionar mi empresa</a>
          {p.rol === 'owner' && <a className="boton boton--secundario w-full sm:w-auto" href="/aula/afiliados">Afiliados</a>}
        </div>}
        {!hechos && !p.certificado && p.cursos[0] && !p.completados.length && <p className="aviso mt-6">¿Nunca has usado un asistente de IA? Empieza por <a href={`/aula?curso=${p.cursos[0].id}`}>{p.cursos[0].titulo}</a>: son {minutos(p.cursos[0])} minutos y te dejan listo para el curso.</p>}
        <p className="mt-8">Todos están incluidos en vuestro plan. El curso principal da el certificado; los demás, cada uno su constancia.</p>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <Tarjeta principal href="/aula?curso=alfabetizacion" imagen="equipo" meta={`Curso principal · ${p.modulos.reduce((a, m) => a + m.duracion_min, 0)} min`} titulo="Alfabetización en IA" descripcion="Lo que pide el Reglamento de IA: qué es, para qué sirve en tu puesto, errores, datos y la política de tu empresa. Con evaluación final." hechos={hechos} total={p.modulos.length} accion={accionPrincipal} />
          {p.cursos.map((c) => {
            const h = c.modulos.filter((m) => p.completados.includes(m.slug)).length, sig = c.modulos.find((m) => !p.completados.includes(m.slug));
            const accion = h === c.modulos.length ? <a className="boton w-full sm:w-auto" href={`/aula?curso=${c.id}`}>Descargar la constancia</a>
              : p.licencia && sig ? <a className="boton w-full sm:w-auto" href={`/aula/curso/${sig.slug}`}>{h ? 'Seguir con' : 'Empezar por'} el módulo {Number(sig.numero)}</a> : null;
            return <Tarjeta key={c.id} href={`/aula?curso=${c.id}`} imagen={`curso-${c.id}`} meta={`${c.herramienta} · Nivel ${c.nivel} · ${minutos(c)} min`} titulo={c.titulo} descripcion={c.descripcion} hechos={h} total={c.modulos.length} accion={accion} />;
          })}
        </div>
        {p.licencia && <p className="mt-10"><a href="/aula/biblioteca">Biblioteca: peticiones listas para copiar, por puesto</a></p>}
        <p className="mt-8 text-grafito">Has entrado como {p.email}. <button className="min-h-[44px] underline" onClick={salir}>Salir</button></p>
      </div>
    );
  }}</ConPerfil>;
}
