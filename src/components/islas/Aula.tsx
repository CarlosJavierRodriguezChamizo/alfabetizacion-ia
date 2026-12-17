import { useEffect, useState } from 'react';
import { descargar, enviar, fecha, type MiPerfil } from '../../lib/cliente/sesion';
import { Avance } from './Avance';
import { Accion, ConPerfil, salir, Visto } from './comun';
import { ITINERARIOS, type Itinerario } from '../../consts';

const minutos = (c: MiPerfil['cursos'][number]) => c.modulos.reduce((a, m) => a + m.duracion_min, 0);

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
      <div className="mt-4"><Avance hecho={hechos} total={c.modulos.length} etiqueta={`Avance de ${c.titulo}`} /></div>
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
    const elegido = p.cursos.find((c) => c.id === new URLSearchParams(location.search).get('curso'));
    if (elegido) return <CursoHerramienta p={p} c={elegido} recargar={recargar} />;
    const siguiente = p.modulos.find((m) => !p.completados.includes(m.slug));
    const hechos = p.modulos.filter((m) => p.completados.includes(m.slug)).length;
    return (
      <div>
        <p className="etiqueta">{p.empresa.razon_social} · Itinerario {ITINERARIOS[p.itinerario as Itinerario]}</p>
        <h1 className="mt-2">{p.certificado ? 'Curso terminado' : hechos ? 'Sigue por donde ibas' : 'Empieza el curso'}</h1>
        {!p.licencia && <p className="aviso aviso--atencion mt-6">La licencia de tu empresa no está activa, así que los módulos están cerrados. {p.rol === 'alumno' ? 'Habla con quien la administra.' : <a href="/precios">Renovar</a>}</p>}
        <div className="mt-6 flex flex-wrap gap-3" data-tarea-principal>
          {p.certificado ? <Accion hacer={() => descargar(`certificado?codigo=${p.certificado!.codigo}`, `certificado-${p.certificado!.codigo}.pdf`)}>Descargar mi certificado</Accion>
            : p.licencia && (siguiente ? <a className="boton w-full sm:w-auto" href={`/aula/curso/${siguiente.slug}`}>{hechos ? 'Seguir con' : 'Empezar por'} el módulo {Number(siguiente.numero)}</a> : <a className="boton w-full sm:w-auto" href="/aula/evaluacion">Hacer la evaluación</a>)}
          {p.rol !== 'alumno' && <a className="boton boton--secundario w-full sm:w-auto" href="/aula/empresa">Gestionar mi empresa</a>}
          {p.rol === 'owner' && <a className="boton boton--secundario w-full sm:w-auto" href="/aula/afiliados">Afiliados</a>}
        </div>
        {!hechos && !p.certificado && p.cursos[0] && !p.completados.length && <p className="aviso mt-6">¿Nunca has usado un asistente de IA? Empieza por <a href={`/aula?curso=${p.cursos[0].id}`}>{p.cursos[0].titulo}</a>: son {minutos(p.cursos[0])} minutos y te dejan listo para el curso.</p>}
        {p.certificado && <p className="mt-4">Emitido el {fecha(p.certificado.fecha)}. Cualquiera puede comprobarlo en <a href={`/certificado/${p.certificado.codigo}`}>alfabetizacionenia.com/certificado/{p.certificado.codigo}</a>.</p>}
        <p className="etiqueta mt-10">{hechos} de {p.modulos.length} módulos</p>
        <div className="mt-2"><Avance hecho={hechos} total={p.modulos.length} etiqueta="Avance del curso" /></div>
        <ol className="mt-5 border-t border-linea">{p.modulos.map((m) => {
          const hecho = p.completados.includes(m.slug);
          return <li key={m.slug} className="max-w-none border-b border-linea"><a href={`/aula/curso/${m.slug}`} className="flex min-h-[64px] items-center gap-4 py-3 no-underline text-tinta hover:bg-niebla"><img src={`/ilustraciones/cartel/modulo-${Number(m.numero)}-480.avif`} alt="" width={96} height={72} loading="lazy" className="h-[60px] w-20 flex-none rounded object-cover sm:h-[72px] sm:w-24" /><span className="flex-1 font-bold">{Number(m.numero)}. {m.titulo}<span className="etiqueta block font-normal">{m.duracion_min} min</span></span>{hecho && <Visto titulo="Completado" />}</a></li>;
        })}</ol>
        {p.cursos.length > 0 && <div className="mt-14 border-t-4 border-linea pt-8">
          <h2>Cursos prácticos</h2>
          <p className="mt-2">Cursos prácticos para el día a día: usar cada asistente y protegeros de los ataques. Puedes hacerlos antes, durante o después del curso. No cuentan para el certificado: cada uno da su propia constancia.</p>
          <ul className="mt-6 border-t border-linea">{p.cursos.map((c) => {
            const hechos = c.modulos.filter((m) => p.completados.includes(m.slug)).length;
            return <li key={c.id} className="max-w-none border-b border-linea"><a href={`/aula?curso=${c.id}`} className="flex min-h-[64px] items-center gap-4 py-3 no-underline text-tinta hover:bg-niebla"><span className="flex-1"><span className="etiqueta block">{c.herramienta} · Nivel {c.nivel} · {minutos(c)} min</span><span className="font-bold">{c.titulo}</span><span className="etiqueta block">{hechos === c.modulos.length ? 'Terminado: descarga la constancia' : hechos ? `${hechos} de ${c.modulos.length} módulos` : `${c.modulos.length} módulos`}</span></span>{hechos === c.modulos.length && <Visto titulo="Terminado" />}<span aria-hidden="true" className="text-xl text-grafito">›</span></a></li>;
          })}</ul>
        </div>}
        {p.licencia && <p className="mt-8"><a href="/aula/biblioteca">Biblioteca: peticiones listas para copiar, por puesto</a></p>}
        <p className="mt-8 text-grafito">Has entrado como {p.email}. <button className="min-h-[44px] underline" onClick={salir}>Salir</button></p>
      </div>
    );
  }}</ConPerfil>;
}
