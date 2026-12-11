/** Consentimiento de cookies (Google Consent Mode v2) y carga de Tag Manager. Ver components/Cookies.astro. */
const CLAVE = 'alfabeta:cookies';
const DOCE_MESES = 365 * 24 * 3600 * 1000;
type Ventana = Window & { dataLayer?: unknown[] };

/** Google exige el objeto `arguments`, no un array: con `...args` ignora la orden. */
function gtag(..._: unknown[]) {
  const w = window as Ventana;
  (w.dataLayer ??= []).push(arguments);
}

function leer(): boolean | null {
  try {
    const r = JSON.parse(localStorage.getItem(CLAVE) ?? 'null') as { analitica: boolean; fecha: string } | null;
    return r && Date.now() - Date.parse(r.fecha) < DOCE_MESES ? r.analitica === true : null;
  } catch { return null; }
}
function guardar(analitica: boolean) {
  try { localStorage.setItem(CLAVE, JSON.stringify({ analitica, fecha: new Date().toISOString() })); } catch { /* sin almacenamiento, se vuelve a preguntar */ }
}

/** La dirección sin parámetros propios (sesión de pago, respuestas): solo quedan los de campaña. */
export function direccionLimpia(href: string): string {
  const u = new URL(href), q = new URLSearchParams();
  u.searchParams.forEach((v, k) => { if (/^(utm_\w+|gclid|gbraid|wbraid|dclid)$/.test(k)) q.set(k, v); });
  return `${u.origin}${u.pathname}${q.size ? `?${q}` : ''}`;
}

let cargado = false;
function cargar(id: string) {
  if (cargado || /^(localhost|127\.|\[)/.test(location.hostname)) return;
  cargado = true;
  gtag('js', new Date()); // Después del `update`: si va antes, Google cuenta la primera visita como «sin permiso».
  const poner = () => { const s = document.createElement('script'); s.async = true; s.src = `https://www.googletagmanager.com/gtm.js?id=${id}`; document.head.append(s); };
  if (document.readyState === 'complete') poner(); else addEventListener('load', poner, { once: true });
}

function borrarCookiesDeGoogle() {
  const raiz = location.hostname.replace(/^www\./, '');
  for (const n of document.cookie.split('; ').map((c) => c.split('=')[0]).filter((n) => /^_g(a|id|at|cl)/.test(n)))
    for (const d of ['', `; domain=${raiz}`, `; domain=.${raiz}`]) document.cookie = `${n}=; path=/; max-age=0${d}`;
}

export function iniciarCookies(aviso: HTMLElement) {
  const id = aviso.dataset.gtm!;
  // 1. Antes que nada, todo denegado. 2. `update` solo con un sí. 3. Y solo entonces se carga el contenedor.
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', functionality_storage: 'granted', security_storage: 'granted' });
  gtag('set', 'ads_data_redaction', true);
  gtag('set', { page_location: direccionLimpia(location.href) });

  const ver = (si: boolean) => { aviso.hidden = !si; document.documentElement.toggleAttribute('data-cookies', si); };
  const aceptar = () => { gtag('consent', 'update', { analytics_storage: 'granted' }); cargar(id); };

  const previa = leer();
  if (previa === null) ver(true); else if (previa) aceptar();

  aviso.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-cookies]');
    if (!b) return;
    const si = b.dataset.cookies === 'si', antes = leer();
    guardar(si); ver(false);
    if (si) { aceptar(); return; }
    gtag('consent', 'update', { analytics_storage: 'denied' });
    borrarCookiesDeGoogle();
    if (antes) location.reload(); // Retirar el permiso deja la página sin el código de Google.
  });
  document.querySelectorAll('[data-cookies-abrir]').forEach((b) => b.addEventListener('click', () => { ver(true); aviso.focus(); }));
}
