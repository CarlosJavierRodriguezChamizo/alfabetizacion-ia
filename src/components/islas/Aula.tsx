import { descargar, fecha } from '../../lib/cliente/sesion';
import { Avance } from './Avance';
import { Accion, ConPerfil, salir, Visto } from './comun';
import { ITINERARIOS, type Itinerario } from '../../consts';

export default function Aula() {
  return <ConPerfil>{(p) => {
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
        {p.certificado && <p className="mt-4">Emitido el {fecha(p.certificado.fecha)}. Cualquiera puede comprobarlo en <a href={`/certificado/${p.certificado.codigo}`}>alfabetizacionenia.com/certificado/{p.certificado.codigo}</a>.</p>}
        <p className="etiqueta mt-10">{hechos} de {p.modulos.length} módulos</p>
        <div className="mt-2"><Avance hecho={hechos} total={p.modulos.length} etiqueta="Avance del curso" /></div>
        <ol className="mt-5 border-t border-linea">{p.modulos.map((m) => {
          const hecho = p.completados.includes(m.slug);
          return <li key={m.slug} className="max-w-none border-b border-linea"><a href={`/aula/curso/${m.slug}`} className="flex min-h-[64px] items-center gap-4 py-3 no-underline text-tinta hover:bg-niebla"><img src={`/ilustraciones/cartel/modulo-${Number(m.numero)}-480.avif`} alt="" width={96} height={72} loading="lazy" className="h-[60px] w-20 flex-none rounded object-cover sm:h-[72px] sm:w-24" /><span className="flex-1 font-bold">{Number(m.numero)}. {m.titulo}<span className="etiqueta block font-normal">{m.duracion_min} min</span></span>{hecho && <Visto titulo="Completado" />}</a></li>;
        })}</ol>
        {p.licencia && <p className="mt-8"><a href="/aula/biblioteca">Biblioteca: peticiones listas para copiar, por puesto</a></p>}
        <p className="mt-8 text-grafito">Has entrado como {p.email}. <button className="min-h-[44px] underline" onClick={salir}>Salir</button></p>
      </div>
    );
  }}</ConPerfil>;
}
