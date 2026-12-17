/** Única fuente de marca, planes, plazas, vigencias y horas. Los importes NO están aquí:
 *  salen de Stripe por lookup_key (ver scripts/generar.mjs). */
export const MARCA = 'Alfabetización en IA';
export const SITE = 'https://alfabetizacionenia.com';
/** Contenedor de Google Tag Manager. No se carga hasta que el visitante acepta (components/Cookies.astro). */
export const GTM = 'GTM-PHSL83LX';
export const CORREO = 'hola@alfabetizacionenia.com';

/** Datos legales del titular (LSSI, art. 10). Vacío = pendiente: se ve en las páginas
 *  legales y `npm run verificar` avisa. Rellenar antes de cobrar en real. */
export const TITULAR = {
  /** Solo en las páginas legales y en los datos de factura del panel de afiliados: en el resto de la web no sale. */
  nombre: 'Carlos Javier Rodríguez Chamizo',
  /** Opcional. Si está vacío no se enseña. */
  telefono: '',
  nif: '25348949M',
  domicilio: 'Calle Jorge Manrique, 20, Marbella (Málaga)',
};

export type PlanId = 'equipo' | 'empresa' | 'grande';
export interface Plan {
  id: PlanId;
  lookupKey: string;
  nombre: string;
  plazas: number;
  tamano: string;
  /** Lo que se lista en la ficha del plan. */
  puntos: string[];
}
export const PLANES: Plan[] = [
  {
    id: 'equipo', lookupKey: 'equipo_anual', nombre: 'Plan Equipo', plazas: 10, tamano: 'Hasta 10 personas',
    puntos: ['Curso con casos por puesto', 'Curso práctico «Usar ChatGPT en tu trabajo»', 'Curso «Ciberseguridad básica para tu empresa»', 'Evaluación', 'Certificados verificables', 'Dossier de cumplimiento', '12 meses de actualizaciones'],
  },
  {
    id: 'empresa', lookupKey: 'empresa_anual', nombre: 'Plan Empresa', plazas: 50, tamano: 'De 11 a 50 personas',
    puntos: ['Todo lo del Plan Equipo', 'Seguimiento persona a persona', 'Soporte por correo'],
  },
  {
    id: 'grande', lookupKey: 'grande_anual', nombre: 'Plan Grande', plazas: 250, tamano: 'De 51 a 250 personas',
    puntos: ['Todo lo del Plan Empresa', 'Itinerario de dirección', 'Revisión de vuestra política de uso de IA'],
  },
];
export const planPorId = (id: string) => PLANES.find((p) => p.id === id);

/** true = suscripción anual de Stripe (precios recurrentes; decidido por el propietario el 16-12-2026).
 *  false = pago anual único. */
export const COBRO_SUSCRIPCION = true;
export const VIGENCIA_MESES = 12;
export const GARANTIA_DIAS = 14;
export const IVA_PCT = 21;

/** Horas declaradas en certificados. generar.mjs falla si no cuadran con los módulos. */
export const HORAS_CURSO = 3.25;
export const VERSION_CURSO = '2026.12';

export const EVALUACION = { preguntas: 10, notaMinima: 70, minutos: 15 };

export const ITINERARIOS = {
  general: 'General',
  direccion: 'Dirección',
  comercial: 'Comercial y marketing',
  administracion: 'Administración y RRHH',
  atencion: 'Atención al cliente',
} as const;
export type Itinerario = keyof typeof ITINERARIOS;

export const TEXTO_CERTIFICADO =
  'Formación en alfabetización en IA conforme al artículo 4 del Reglamento (UE) 2024/1689. Acreditación emitida por Alfabetización en IA (alfabetizacionenia.com); no es una certificación oficial.';

/** Páginas de fases posteriores. Mientras sean false nada enlaza a ellas. */
export const PAGINAS = { plantilla: false, partners: true };

export const horasTexto = (h: number) => {
  const e = Math.floor(h);
  const resto = ({ 0.25: ' y cuarto', 0.5: ' y media', 0.75: ' y tres cuartos' } as Record<number, string>)[h - e];
  if (h % 1 && !resto) throw new Error(`horasTexto: ${h} no es un cuarto de hora`);
  return `${e} horas${resto ?? ''}`;
};
export const euros = (cent: number) =>
  new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', useGrouping: 'always' as unknown as boolean, minimumFractionDigits: cent % 100 ? 2 : 0 }).format(cent / 100);
