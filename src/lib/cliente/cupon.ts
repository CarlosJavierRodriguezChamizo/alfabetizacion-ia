/** Cupón de afiliado que llega en el enlace (?cupon=CODIGO). Se guarda en este navegador 60 días
 *  para aplicarlo solo al comprar: lo ha pedido quien pulsa el enlace, no rastrea a nadie. */
const CLAVE = 'aeia-cupon', VALIDADO = 'aeia-cupon-ok', DIAS = 60;

export function guardarCupon() {
  const c = new URLSearchParams(location.search).get('cupon')?.trim().toUpperCase();
  if (c && /^[A-Z0-9-]{3,24}$/.test(c)) try { localStorage.setItem(CLAVE, JSON.stringify({ c, hasta: Date.now() + DIAS * 864e5 })); sessionStorage.removeItem(VALIDADO); } catch { /* sin almacenamiento */ }
}

export function cuponGuardado(): string | undefined {
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE) ?? 'null') as { c: string; hasta: number } | null;
    if (g && g.hasta > Date.now()) return g.c;
    localStorage.removeItem(CLAVE);
  } catch { /* sin almacenamiento */ }
  return undefined;
}

/** Comprueba el cupón guardado (una vez por visita) y, si vale, avisa del descuento y enseña los precios rebajados.
 *  Si no vale, lo olvida sin decir nada: el precio de la web sigue siendo el de siempre. */
export async function avisarCupon() {
  const c = cuponGuardado();
  if (!c) return;
  let pct: number | undefined;
  try {
    const guardado = JSON.parse(sessionStorage.getItem(VALIDADO) ?? 'null') as { c: string; pct: number } | null;
    if (guardado?.c === c) pct = guardado.pct;
    else {
      const r = await (await fetch(`/api/afiliados?cupon=${encodeURIComponent(c)}`)).json() as { valido: boolean; pct?: number };
      if (!r.valido) { localStorage.removeItem(CLAVE); return; }
      pct = r.pct ?? 10; sessionStorage.setItem(VALIDADO, JSON.stringify({ c, pct }));
    }
  } catch { return; }
  const aviso = document.querySelector<HTMLElement>('[data-aviso-cupon]');
  if (aviso) {
    aviso.querySelector('[data-texto]')!.textContent = `Tienes el cupón ${c}: un ${pct} % de descuento en el primer año de cualquier plan. Se aplica solo al pagar; lo verás en el resumen de la compra.`;
    aviso.hidden = false;
  }
  const eur = (n: number) => new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(n / 100);
  document.querySelectorAll<HTMLElement>('[data-precio-cupon]').forEach((e) => {
    e.textContent = `Con tu cupón: ${eur(Math.round(Number(e.dataset.precioCupon) * (100 - pct!) / 100))} el primer año, más IVA`;
    e.hidden = false;
  });
}
