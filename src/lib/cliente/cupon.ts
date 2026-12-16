/** Cupón de afiliado que llega en el enlace (?cupon=CODIGO). Se guarda en este navegador 60 días
 *  para aplicarlo solo al comprar: lo ha pedido quien pulsa el enlace, no rastrea a nadie. */
const CLAVE = 'aeia-cupon', DIAS = 60;

export function guardarCupon() {
  const c = new URLSearchParams(location.search).get('cupon')?.trim().toUpperCase();
  if (c && /^[A-Z0-9-]{3,24}$/.test(c)) try { localStorage.setItem(CLAVE, JSON.stringify({ c, hasta: Date.now() + DIAS * 864e5 })); } catch { /* sin almacenamiento */ }
}

export function cuponGuardado(): string | undefined {
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE) ?? 'null') as { c: string; hasta: number } | null;
    if (g && g.hasta > Date.now()) return g.c;
    localStorage.removeItem(CLAVE);
  } catch { /* sin almacenamiento */ }
  return undefined;
}
