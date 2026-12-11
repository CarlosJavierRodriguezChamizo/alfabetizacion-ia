import type { CSSProperties } from 'react';
/** Barra de avance. Al aparecer crece desde `desde` hasta `hecho`. */
export const Avance = ({ hecho, total, desde = 0, etiqueta }: { hecho: number; total: number; desde?: number; etiqueta: string }) => (
  <div className="avance" role="progressbar" aria-label={etiqueta} aria-valuemin={0} aria-valuemax={total} aria-valuenow={hecho}>
    <div className="avance__lleno" style={{ transform: `scaleX(${hecho / total})`, '--desde': desde / total } as CSSProperties} />
  </div>
);
