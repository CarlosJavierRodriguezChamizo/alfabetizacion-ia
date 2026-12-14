import { useEffect, useState } from 'react';
import { ITINERARIOS } from '../../consts';
import { leer, mensaje } from '../../lib/cliente/sesion';
import { ConPerfil } from './comun';
import { Copiar } from './Copiar';

interface Peticion { id: string; puesto: string; sector: string; titulo: string; peticion: string; ejemplo: Record<string, string>; comprueba: string }

/** Los huecos, a la vista: son lo único que hay que cambiar. */
export const ConHuecos = ({ texto }: { texto: string }) => <>{texto.split(/(\[[^\]]+\])/).map((t, i) => (t.startsWith('[') ? <mark key={i} className="subrayado font-bold">{t}</mark> : t))}</>;

function Lista() {
  const [d, setD] = useState<{ puesto: string; peticiones: Peticion[] } | null>(null);
  const [puesto, setPuesto] = useState('');
  const [sector, setSector] = useState('');
  const [error, setError] = useState('');
  useEffect(() => { leer<{ puesto: string; peticiones: Peticion[] }>('biblioteca').then((x) => { setD(x); setPuesto(x.puesto); }, (e) => setError(mensaje(e))); }, []);
  if (error) return <div className="aviso aviso--atencion" role="alert">{error} <a href="/aula">Volver al aula</a></div>;
  if (!d) return <p className="etiqueta" role="status">Abriendo la biblioteca…</p>;
  const sectores = [...new Set(d.peticiones.map((p) => p.sector))].sort();
  const suyas = d.peticiones.filter((p) => p.puesto === puesto && (!sector || p.sector === sector));
  return (
    <div>
      <p className="etiqueta"><a href="/aula">Aula</a> · Biblioteca</p>
      <h1 className="mt-2">Peticiones listas para copiar</h1>
      <p className="entrada mt-4">Copia la petición, cambia lo subrayado y pégala en tu asistente. Las hemos probado una a una. Recuerda: sin nombres ni datos de nadie.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="puesto">Puesto</label><select id="puesto" className="mt-1" value={puesto} onChange={(e) => setPuesto(e.currentTarget.value)}>{Object.entries(ITINERARIOS).map(([k, t]) => <option key={k} value={k}>{k === d.puesto ? `${t} (el tuyo)` : t}</option>)}</select></div>
        <div><label htmlFor="sector">Tipo de empresa del ejemplo</label><select id="sector" className="mt-1" value={sector} onChange={(e) => setSector(e.currentTarget.value)}><option value="">Todos</option>{sectores.map((x) => <option key={x} value={x}>{x}</option>)}</select></div>
      </div>
      <p className="etiqueta mt-6" role="status">{suyas.length} peticiones</p>
      <div className="mt-2 border-t border-linea">{suyas.map((p) => <details key={p.id} className="desplegable border-b border-linea"><summary className="min-h-[64px] cursor-pointer py-4 font-bold">{p.titulo}<span className="etiqueta block font-normal">{p.sector}</span></summary>
        <div className="pb-7"><p className="max-w-none whitespace-pre-wrap border-l-4 border-azul bg-niebla px-4 py-3"><ConHuecos texto={p.peticion} /></p>
          <div className="mt-3"><Copiar texto={p.peticion}>Copiar la petición</Copiar></div>
          <p className="mt-5 font-bold">Comprueba antes de usarla</p><p className="mt-1">{p.comprueba}</p>
          <p className="mt-5 font-bold">Con qué se rellena</p><dl className="mt-1 grid gap-2">{Object.entries(p.ejemplo).filter(([k, v]) => v !== `[${k}]`).map(([k, v]) => <div key={k}><dt className="etiqueta">{k}</dt><dd>{v}</dd></div>)}</dl></div></details>)}</div>
    </div>
  );
}
export default function Biblioteca() { return <ConPerfil>{() => <Lista />}</ConPerfil>; }
