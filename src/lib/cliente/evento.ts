/** Evento anónimo del embudo: sin cookies, sin identificador, sin datos personales. */
export function evento(nombre: string, props: Record<string, string | number> = {}) {
  const datos = JSON.stringify({ nombre, ruta: location.pathname, props });
  try { navigator.sendBeacon('/api/evento', new Blob([datos], { type: 'application/json' })); } catch { /* medir nunca rompe la página */ }
}
