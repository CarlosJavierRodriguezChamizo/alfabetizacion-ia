import { useEffect, useState } from 'react';
import { Visto } from './Visto';
interface Dato { codigo: string; nombre: string; empresa: string; fecha: string; horas: number; contenidos: string[] }
export default function Verificar() {
  const [d, setD] = useState<Dato | null>(null);
  const [error, setError] = useState('');
  const [codigo, setCodigo] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const buscar = async (c: string) => {
    setError(''); setD(null); setOcupado(true);
    try { const r = await fetch(`/api/certificado?verificar=1&codigo=${encodeURIComponent(c.trim())}`); const x = await r.json(); if (!r.ok) throw new Error(x.error); setD(x); } catch (e) { setError((e instanceof Error && e.message) || 'No hemos podido comprobarlo. Inténtalo de nuevo.'); } finally { setOcupado(false); }
  };
  useEffect(() => { const c = location.pathname.split('/')[2]; if (c) { setCodigo(c); buscar(c); } }, []);
  return <div>
    {d ? <div role="status" className="ficha entra !border-2 !border-visto"><p className="flex items-center gap-2 font-bold text-visto"><Visto />Certificado válido · {d.codigo}</p><p className="mt-2 text-[length:var(--t-2xl)] font-bold leading-tight">{d.nombre}</p>
      <p className="mt-4">{d.empresa.replace(/\.$/, '')}. {String(d.horas).replace('.', ',')} horas de formación en alfabetización en IA, con evaluación superada el {new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeZone: 'Europe/Madrid' }).format(new Date(d.fecha))}.</p>
      <h2 className="mt-6 !text-[length:var(--t-lg)]">Contenidos</h2><ol className="mt-2 list-decimal pl-5">{d.contenidos.map((c) => <li key={c}>{c}</li>)}</ol><p className="mt-6 text-grafito">Acreditación emitida por Alfabetización en IA (alfabetizacionenia.com). No es una certificación oficial.</p></div>
      : error && <p className="aviso aviso--atencion" role="alert">{error}</p>}
    <form className="mt-8 max-w-[440px]" onSubmit={(e) => { e.preventDefault(); buscar(codigo); }}><label htmlFor="cod">{d ? 'Comprobar otro código' : 'Código del certificado'}</label><input id="cod" type="text" className="mt-1" required placeholder="ALF-XXXXX-XXXXX" value={codigo} onChange={(e) => setCodigo(e.target.value)} /><button className="boton mt-4 w-full sm:w-auto" disabled={ocupado} aria-busy={ocupado}>Comprobar</button></form>
  </div>;
}
