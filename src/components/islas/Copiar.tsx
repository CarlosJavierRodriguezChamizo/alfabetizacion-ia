import { useState } from 'react';

export function Copiar({ texto, children = 'Copiar', disabled }: { texto: string; children?: string; disabled?: boolean }) {
  const [estado, setEstado] = useState<'' | 'bien' | 'mal'>('');
  return <span className="inline-flex flex-wrap items-center gap-3">
    <button type="button" className="boton boton--secundario" disabled={disabled} onClick={async () => { try { await navigator.clipboard.writeText(texto); setEstado('bien'); } catch { setEstado('mal'); } setTimeout(() => setEstado(''), 4000); }}>{children}</button>
    <span role="status" className="etiqueta">{estado === 'bien' ? 'Copiada.' : estado === 'mal' ? 'No se ha podido copiar. Selecciónala a mano.' : ''}</span>
  </span>;
}
