import { useEffect, useState } from 'react';
import { CASOS, CLAVE_RESULTADO, type ResultadoReto } from '../../lib/reto';
import { evento } from '../../lib/cliente/evento';
import { ga } from '../../lib/cliente/ga';
import { comprar } from '../../lib/cliente/comprar';
import { euros, planPorId } from '../../consts';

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
    <div>
      <p className="etiqueta">Tu resultado</p>
      <h1 className="mt-1">Has acertado {d.puntos} de {d.total}. {d.titular}</h1>
      <p className="mt-4 text-[length:var(--t-md)]">{d.resumen}</p>

      {fallos.length > 0 && <>
        <h2 className="mt-10 !text-[length:var(--t-lg)]">Los que te han costado</h2>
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
  );
}
