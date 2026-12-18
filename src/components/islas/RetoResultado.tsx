import { useEffect, useState } from 'react';
import { CASOS, CLAVE_RESULTADO, type ResultadoReto } from '../../lib/reto';
import { evento } from '../../lib/cliente/evento';
import { ga } from '../../lib/cliente/ga';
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

/** Logotipos oficiales en vector (24×24, trazados de Simple Icons, CC0) con el color de cada marca.
 *  El correo no tiene logotipo propio: va un sobre en el azul de la web. */
const REDES = [
  { id: 'linkedin', nombre: 'LinkedIn', color: '#0A66C2', d: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z' },
  { id: 'whatsapp', nombre: 'WhatsApp', color: '#25D366', d: 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z' },
  { id: 'facebook', nombre: 'Facebook', color: '#0866FF', d: 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z' },
  { id: 'correo', nombre: 'Correo', color: 'var(--azul)', d: '' },
] as const;

/** Compartir el resultado: cada red recibe /reto/r/<aciertos>, con su tarjeta, y una UTM propia para
 *  medir en GA4 cuántas visitas y retos trae cada persona que comparte (member get member). */
function Compartir({ puntos, total }: { puntos: number; total: number }) {
  const url = (red: string) => `${SITE}/reto/r/${puntos}?utm_source=${red}&utm_medium=compartir&utm_campaign=reto_compartir`;
  const texto = `He acertado ${puntos} de ${total} en el reto «¿Real o falso?» de los engaños con IA. ¿Lo superas? Son cuatro minutos:`;
  const enlace = (red: string) => {
    const u = encodeURIComponent(url(red));
    if (red === 'linkedin') return `https://www.linkedin.com/sharing/share-offsite/?url=${u}`;
    if (red === 'whatsapp') return `https://wa.me/?text=${encodeURIComponent(`${texto} ${url(red)}`)}`;
    if (red === 'facebook') return `https://www.facebook.com/sharer/sharer.php?u=${u}`;
    return `mailto:?subject=${encodeURIComponent('¿Distinguirías un engaño hecho con IA?')}&body=${encodeURIComponent(`${texto}\n\n${url(red)}`)}`;
  };
  return (
    <div className="ficha mt-10">
      <p className="etiqueta">Reta a tu equipo</p>
      <p className="mt-1 text-[length:var(--t-lg)] font-bold leading-tight">¿Lo harían mejor tus compañeros?</p>
      <p className="mt-2">Comparte tu resultado. Les llega tu puntuación y el reto, sin tu correo ni tus respuestas.</p>
      <ul className="reto-compartir mt-4">{REDES.map((r) => (
        <li key={r.id}>
          <a href={enlace(r.id)} {...(r.id === 'correo' ? {} : { target: '_blank', rel: 'noopener' })} onClick={() => ga('reto_compartir', { reto_red: r.id, reto_puntos: puntos })}>
            <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" style={{ color: r.color }}>
              {r.d ? <path d={r.d} fill="currentColor" /> : <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><rect x="2.5" y="4.5" width="19" height="15" rx="2" /><path d="m3 6 9 7 9-7" /></g>}
            </svg>
            <span>{r.nombre}<span className="sr-only">{r.id === 'correo' ? ': enviar por correo' : ': compartir (se abre en otra ventana)'}</span></span>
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
          <span>{TIPO[c.tipo]}</span><span className="sr-only">{bien ? ': acertado' : ': fallado'}</span>
        </li>;
      })}</ol>
      <div className="mt-2 flex justify-center lg:mt-6"><a href="#que-hacer" className="inline-flex min-h-[44px] items-center gap-2 font-bold">Qué hacer ahora <span aria-hidden="true">↓</span></a></div>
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
      <Compartir puntos={d.puntos} total={d.total} />
      <p className="mt-8"><a href="/reto" className="inline-flex min-h-[44px] items-center">Repetir el reto</a></p>
      </div>
      </div></div>
    </div>
  );
}
