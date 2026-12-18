import { useEffect, useState } from 'react';
import { CASOS, CLAVE_RESULTADO, type ResultadoReto } from '../../lib/reto';
import { evento } from '../../lib/cliente/evento';
import { ga } from '../../lib/cliente/ga';
import { enlacesCompartir } from '../../lib/compartir';
import { comprar } from '../../lib/cliente/comprar';
import { euros, planPorId, MARCA, SITE } from '../../consts';

const TIPO: Record<string, string> = { sms: 'SMS', correo: 'Correo', whatsapp: 'WhatsApp', factura: 'Factura', foto: 'Foto', audio: 'Audio', video: 'Vídeo' };

/** La ilustración con el marcador encima: el anillo se llena y la cifra cuenta hasta los aciertos. */
function Marcador({ puntos, total }: { puntos: number; total: number }) {
  const [n, setN] = useState(puntos);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let id = 0; const t0 = performance.now(), dura = 1100;
    const paso = (t: number) => { const k = Math.min(1, (t - t0) / dura); setN(Math.round(puntos * (1 - (1 - k) ** 3))); if (k < 1) id = requestAnimationFrame(paso); };
    id = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(id);
  }, [puntos]);
  return (
    <figure className="reto-marcador">
      <picture>
        <source type="image/avif" srcSet="/ilustraciones/cartel/reto-tijeras-480.avif 480w, /ilustraciones/cartel/reto-tijeras-760.avif 760w, /ilustraciones/cartel/reto-tijeras-1120.avif 1120w" sizes="(min-width: 1024px) 480px, 100vw" />
        <img src="/ilustraciones/cartel/reto-tijeras-1120.webp" srcSet="/ilustraciones/cartel/reto-tijeras-480.webp 480w, /ilustraciones/cartel/reto-tijeras-1120.webp 1120w" sizes="(min-width: 1024px) 480px, 100vw" width={1120} height={840} alt="Una mano corta con unas tijeras los hilos que movían un móvil" className="reto-marcador__img" />
      </picture>
      <div className="reto-marcador__tarjeta" aria-hidden="true">
        <svg viewBox="0 0 120 120" className="reto-marcador__anillo">
          <circle cx="60" cy="60" r="50" className="reto-anillo__fondo" />
          <circle cx="60" cy="60" r="50" pathLength={100} className="reto-anillo" style={{ '--fin': 100 - (puntos / total) * 100 } as any} transform="rotate(-90 60 60)" />
          <text x="60" y="58" textAnchor="middle" className="reto-anillo__cifra">{n}</text>
          <text x="60" y="80" textAnchor="middle" className="reto-anillo__de">de {total}</text>
        </svg>
        <p>aciertos</p>
      </div>
    </figure>
  );
}

/** Compartir el resultado, justo debajo del marcador (member get member): una fila que cabe en la primera
 *  pantalla del móvil, con solo los logotipos ahí y el nombre de la red desde 640 px. Enlaces y logotipos en
 *  src/lib/compartir.ts. */
function Compartir({ puntos, total }: { puntos: number; total: number }) {
  return (
    <div className="reto-compartir-fila">
      <p className="font-bold" id="reta">Reta a tu equipo<span className="hidden sm:inline">:</span></p>
      <ul className="reto-compartir" aria-labelledby="reta">{enlacesCompartir(SITE, puntos, total, 'web').map((r) => (
        <li key={r.id}>
          <a href={r.href} aria-label={r.id === 'correo' ? 'Enviar por correo' : `Compartir en ${r.nombre} (se abre en otra ventana)`} {...(r.id === 'correo' ? {} : { target: '_blank', rel: 'noopener' })} onClick={() => ga('reto_compartir', { reto_red: r.id, reto_puntos: puntos })}>
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" style={{ color: r.color }}>
              {r.d ? <path d={r.d} fill="currentColor" /> : <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><rect x="2.5" y="4.5" width="19" height="15" rx="2" /><path d="m3 6 9 7 9-7" /></g>}
            </svg>
            <span className="hidden sm:inline" aria-hidden="true">{r.nombre}</span>
          </a>
        </li>
      ))}</ul>
    </div>
  );
}

/** Página de gracias del reto: el resultado (guardado en sessionStorage por la página del reto, sin el correo)
 *  y el Plan Equipo como siguiente paso. */
export default function RetoResultado({ precio }: { precio: number }) {
  const [d, setD] = useState<ResultadoReto | null | undefined>(undefined);
  const [error, setError] = useState('');
  const plan = planPorId('equipo')!;

  useEffect(() => {
    let r: ResultadoReto | null = null;
    try { r = JSON.parse(sessionStorage.getItem(CLAVE_RESULTADO) ?? 'null'); } catch { /* sin almacenamiento */ }
    setD(r);
    if (r) { ga('reto_resultado', { reto_puntos: r.puntos, reto_nivel: r.nivel }); evento('reto_resultado', { nivel: r.nivel }); }
  }, []);
  // A pantalla completa, como el reto: la página de detrás no se desplaza.
  useEffect(() => {
    if (!d) return;
    document.documentElement.classList.add('reto-abierto');
    return () => document.documentElement.classList.remove('reto-abierto');
  }, [!!d]);

  if (d === undefined) return <p className="etiqueta">Cargando tu resultado…</p>;
  if (!d) return (
    <div>
      <h1>Tu resultado del reto</h1>
      <p className="mt-4">No encontramos tu resultado en este navegador. Si ya hiciste el reto, te lo hemos mandado por correo.</p>
      <a className="boton mt-6" href="/reto">Hacer el reto</a>
    </div>
  );

  const fallos = CASOS.filter((c) => d.fallos.includes(c.id));
  return (
    <div className="reto-pantalla" role="dialog" aria-modal="true" aria-label="Tu resultado del reto">
      <div className="reto-pantalla__barra">
        <div className="hoja flex items-center justify-between gap-4">
          <a href="/" className="inline-flex min-h-[44px] items-center gap-2 !text-tinta no-underline">
            <img src="/icono.svg" alt="" width={30} height={30} className="block h-[30px] w-[30px]" />
            <span className="text-[1.125rem] font-[800] leading-none tracking-tight sm:text-[1.25rem]">{MARCA}</span>
          </a>
          <a href="/" className="reto-pantalla__salir inline-flex items-center gap-1 no-underline">Salir<span aria-hidden="true">×</span></a>
        </div>
      </div>
      <div className="reto-pantalla__cuerpo"><div className="hoja">
      <section className="reto-portada">
      <div className="grid items-center gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] lg:gap-14">
        <div>
          <p className="etiqueta">Tu resultado</p>
          <h1 className="reto-portada__titulo mt-1">Has acertado {d.puntos} de {d.total}. {d.titular}</h1>
          <p className="mt-2 lg:mt-4 lg:text-[length:var(--t-md)]">{d.resumen}</p>
        </div>
        <Marcador puntos={d.puntos} total={d.total} />
      </div>
      <ol className="reto-casos mt-4 lg:mt-8" aria-label="Caso por caso">{CASOS.map((c, i) => {
        const bien = !d.fallos.includes(c.id);
        return <li key={c.id} data-estado={bien ? 'bien' : 'mal'} style={{ '--i': i } as any}>
          <span className="reto-casos__marca" aria-hidden="true">{bien ? '✓' : '✗'}</span>
          <span className="reto-casos__tipo">{TIPO[c.tipo]}</span><span className="sr-only">{bien ? ': acertado' : ': fallado'}</span>
        </li>;
      })}</ol>
      <div className="mt-3 lg:mt-6"><Compartir puntos={d.puntos} total={d.total} /></div>
      <div className="mt-1 flex justify-center lg:mt-4"><a href="#que-hacer" className="inline-flex min-h-[44px] items-center gap-2 font-bold">Qué hacer ahora <span aria-hidden="true">↓</span></a></div>
      </section>

      <div id="que-hacer" className="mx-auto max-w-[820px] scroll-mt-4 pb-20">
      {fallos.length > 0 && <>
        <h2 className="mt-4 !text-[length:var(--t-lg)]">Los que te han costado</h2>
        <ul className="mt-3">{fallos.map((c) => (
          <li key={c.id} className="border-t border-linea py-4"><p className="font-bold">{c.contexto}</p><p className="mt-1">{c.verdad === 'real' ? 'Era real.' : 'Era falso.'} <span className="font-bold text-visto">Qué hacer:</span> {c.hacer}</p></li>
        ))}</ul>
      </>}

      <h2 className="mt-10 !text-[length:var(--t-lg)]">La regla que protege a tu empresa</h2>
      <ol className="mt-3 list-decimal space-y-2 pl-6">
        <li>Ningún pago, cambio de cuenta ni contraseña se da por un mensaje, un audio o una videollamada.</li>
        <li>Se corta con educación y se comprueba por otro canal: tú llamas al número de siempre.</li>
        <li>Los pagos por encima de una cifra los aprueban dos personas, y cualquiera puede pararlos si tiene dudas.</li>
      </ol>
      <p className="mt-3">Sirve de poco si solo la conoces tú. El engaño llega a quien lleva las facturas, al que contesta el teléfono o a quien está de vacaciones ese día.</p>

      <div className="ficha mt-10 !border-2 !border-azul">
        <p className="etiqueta">Para que lo sepa todo tu equipo</p>
        <p className="mt-1 text-[length:var(--t-lg)] font-bold leading-tight">{plan.nombre}, {euros(precio)} al año más IVA</p>
        <p className="mt-1">Hasta {plan.plazas} personas: <strong>{euros(Math.round(precio / plan.plazas))} por persona y año</strong> con el plan lleno.</p>
        <p className="mt-3">Incluye el curso «Ciberseguridad básica para tu empresa», con estos casos y muchos más, y además:</p>
        <ul className="mt-2 list-disc pl-5">{plan.puntos.filter((x) => !x.includes('Ciberseguridad')).map((x) => <li key={x}>{x}</li>)}</ul>
        <div className="mt-5 flex flex-wrap gap-3">
          <button className="boton w-full sm:w-auto" type="button" onClick={(e) => { ga('reto_compra_clic', { reto_puntos: d.puntos }); comprar(plan.id, 'reto', e.currentTarget, setError); }}>Comprar el {plan.nombre}</button>
          <a className="boton boton--secundario w-full sm:w-auto" href="/curso" onClick={() => ga('reto_ver_curso')}>Ver el curso antes</a>
        </div>
        {error && <p className="error mt-3" role="alert">{error}</p>}
        <p className="mt-4 text-[length:var(--t-xs)] text-grafito">Garantía de 14 días si no habéis completado ningún módulo. ¿Sois más de 10? <a href="/precios">Mira los otros planes</a>.</p>
      </div>
      <p className="mt-8"><a href="/reto" className="inline-flex min-h-[44px] items-center">Repetir el reto</a></p>
      </div>
      </div></div>
    </div>
  );
}
