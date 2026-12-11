import { useEffect, useMemo, useRef, useState } from 'react';

export interface Video { titulo: string; segundos: number; vtt: string; url: string | null }
const tiempo = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const frases = (vtt: string) => vtt.split('\n\n').filter((b) => b.includes('-->')).map((b) => b.split('\n').slice(1).join(' ')).join(' ');

/** Los vídeos del módulo, uno a uno. Al acabar uno se ofrece el siguiente; nada arranca solo. */
export function Videos({ videos, cartel }: { videos: Video[]; cartel: string }) {
  const [n, setN] = useState(0);
  const [acabado, setAcabado] = useState(false);
  const [falla, setFalla] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);
  const v = videos[n], pista = useMemo(() => URL.createObjectURL(new Blob([v.vtt], { type: 'text/vtt' })), [v]);
  useEffect(() => () => URL.revokeObjectURL(pista), [pista]);
  const ir = (i: number, reproducir = false) => { setN(i); setAcabado(false); setFalla(false); if (reproducir) setTimeout(() => ref.current?.play().catch(() => {}), 50); };
  return (
    <div>
      {v.url && !falla ? <video key={n} ref={ref} className="block aspect-video h-auto w-full rounded-md bg-tinta" controls playsInline preload="metadata" poster={cartel} aria-label={v.titulo} src={v.url} onEnded={() => setAcabado(true)} onError={() => setFalla(true)}>
          <track kind="captions" srcLang="es" label="Español" src={pista} default /></video>
        : <p className="aviso aviso--atencion" role="alert">El vídeo no se abre ahora mismo. Recarga la página o lee el texto del vídeo, que está debajo.</p>}
      <p className="etiqueta mt-2">Narrado con la voz de Carlos Javier, generada con IA.</p>
      {acabado && videos[n + 1] && <button type="button" className="boton mt-4 w-full sm:w-auto" onClick={() => ir(n + 1, true)}>Ver el siguiente: {videos[n + 1].titulo}</button>}
      <ol className="mt-4 border-t border-linea">{videos.map((x, i) => <li key={x.titulo} className="max-w-none border-b border-linea">
        <button type="button" aria-current={i === n || undefined} onClick={() => ir(i, true)} className={`flex min-h-[52px] w-full items-center gap-3 px-2 py-2 text-left hover:bg-niebla ${i === n ? 'bg-azul-claro font-bold' : ''}`}><span className="flex-1">{i + 1}. {x.titulo}</span><span className="etiqueta tabular-nums">{tiempo(x.segundos)}</span></button></li>)}</ol>
      <details className="mt-3"><summary className="min-h-[44px] cursor-pointer py-2">Leer el texto de este vídeo</summary><p className="mt-1">{frases(v.vtt)}</p></details>
    </div>
  );
}
