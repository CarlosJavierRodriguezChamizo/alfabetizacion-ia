/** Evento para Google Analytics 4 a través de Tag Manager. Se apunta en `dataLayer` siempre, pero
 *  Google no lo recibe si el visitante no ha aceptado la analítica: Tag Manager solo se carga con
 *  permiso (lib/cliente/cookies.ts) y entonces procesa lo que ya estaba en la cola.
 *  Nunca lleva datos personales: ni correo ni texto escrito por la persona.
 *  Cómo se configura en Tag Manager: docs/RETO-GA4.md. */
type Ventana = Window & { dataLayer?: unknown[]; google_tag_manager?: unknown };

/** `despues`: lo que se hace cuando el evento ya ha salido (p. ej. cambiar de página). Si Tag Manager
 *  no está cargado, se hace al momento; si lo está, como mucho en 1,2 s. */
export function ga(evento: string, parametros: Record<string, string | number> = {}, despues?: () => void) {
  const w = window as Ventana;
  let hecho = false;
  const seguir = () => { if (!hecho) { hecho = true; despues?.(); } };
  try {
    (w.dataLayer ??= []).push({ event: evento, ...parametros, ...(despues && { eventCallback: seguir, eventTimeout: 1200 }) });
  } catch { /* medir nunca rompe la página */ }
  if (despues) { if (!w.google_tag_manager) seguir(); else setTimeout(seguir, 1300); }
}
