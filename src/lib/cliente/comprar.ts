import { evento } from './evento';
import { cuponGuardado } from './cupon';

export async function comprar(plan: string, origen: string, boton: HTMLButtonElement | null, alError: (m: string) => void) {
  const texto = boton?.textContent ?? '';
  const ocupar = (si: boolean) => { if (boton) { boton.disabled = si; boton.ariaBusy = String(si); boton.textContent = si ? 'Abriendo el pago…' : texto; } };
  ocupar(true);
  evento('checkout_inicio', { plan, origen });
  try {
    const r = await fetch('/api/checkout', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ plan, origen, cupon: cuponGuardado() }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok || !d.url) throw new Error(d.error);
    location.href = d.url;
  } catch (e) {
    alError((e instanceof Error && e.message) || 'No hemos podido abrir el pago. Inténtalo de nuevo.');
    ocupar(false);
  }
}
