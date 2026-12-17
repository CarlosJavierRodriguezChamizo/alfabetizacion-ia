/** Páginas fijas que deben salir en Google, con la fecha de su último cambio de contenido y sus imágenes.
 *  De aquí sale /sitemap.xml. `verificar` falla si una página indexable no está. Cambia `fecha` solo si cambia el texto. */
export interface Pagina { ruta: string; fecha: string; imagenes?: string[] }
export const PAGINAS_FIJAS: Pagina[] = [
  { ruta: '/', fecha: '2026-12-11', imagenes: ['archivar', 'sector-gestoria', 'sector-clinica', 'sector-tienda', 'sector-taller'] },
  { ruta: '/curso', fecha: '2026-12-11', imagenes: ['equipo', ...Array.from({ length: 8 }, (_, i) => `modulo-${i + 1}`)] },
  { ruta: '/precios', fecha: '2026-12-11' },
  { ruta: '/diagnostico', fecha: '2026-12-11' },
  { ruta: '/reto', fecha: '2026-12-17' },
  { ruta: '/sobre', fecha: '2026-12-16' },
  { ruta: '/transparencia-ia', fecha: '2026-12-17' },
  { ruta: '/condiciones', fecha: '2026-12-11' },
  { ruta: '/privacidad', fecha: '2026-12-17' },
  { ruta: '/cookies', fecha: '2026-12-16' },
  { ruta: '/afiliados', fecha: '2026-12-16' },
  { ruta: '/aviso-legal', fecha: '2026-12-11' },
];
