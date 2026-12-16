import { GARANTIA_DIAS, HORAS_CURSO, horasTexto } from '../consts';
/** Preguntas frecuentes. Las mismas que se ven van al JSON-LD. */
export const FAQ = {
  obligatorio: { q: '¿Es obligatorio formar a mi equipo en IA?', a: 'Si tu empresa usa sistemas de IA, el artículo 4 del Reglamento (UE) 2024/1689 te obliga a tomar medidas para apoyar la alfabetización en IA de quienes los usan. No fija un nivel concreto ni impone un curso determinado: formar al equipo es la forma más directa de hacerlo.' },
  certificado: { q: '¿Hace falta un certificado oficial?', a: 'No. No existe un certificado oficial de alfabetización en IA para empresas, y la Comisión Europea dice que no es necesario: basta un registro interno de lo que habéis hecho. Nuestro certificado y el dossier sirven para eso, y lo decimos en el propio documento.' },
  duracion: { q: '¿Cuánto tiempo lleva?', a: `Unas ${horasTexto(HORAS_CURSO)} por persona, con la evaluación incluida. Cabe en una tarde, o a ratos: el aula guarda por dónde va cada uno.` },
  chatgpt: { q: 'Solo usamos ChatGPT. ¿Nos afecta?', a: 'Sí. Para el Reglamento, una empresa que usa un sistema de IA en su actividad es responsable de su despliegue, aunque no lo haya fabricado ni lo pague. La obligación de alfabetización incluye ese caso.' },
  empresa: { q: '¿Por qué el precio es por empresa?', a: 'Porque lo que hay que ordenar es la empresa entera. Pagas según el tamaño del equipo y repartes las plazas como quieras.' },
  garantia: { q: '¿Y si no nos convence?', a: `Tienes ${GARANTIA_DIAS} días para pedir la devolución completa, siempre que nadie haya completado un módulo.` },
  factura: { q: '¿Recibo factura?', a: 'Sí. Al pagar se piden la razón social y el CIF, y la factura llega por correo con el IVA desglosado.' },
  renovacion: { q: '¿Qué pasa al cabo del año?', a: 'Se renueva sola, al mismo precio, para que el equipo no pierda el acceso ni las actualizaciones. Te avisamos por correo antes del cobro y la puedes cancelar cuando quieras desde el panel de tu empresa. Si cancelas, el acceso dura hasta el final del año pagado y los certificados ya emitidos siguen siendo verificables.' },
  tecnico: { q: '¿Hace falta saber de informática?', a: 'No. Si alguien de tu equipo sabe escribir un correo, puede hacer el curso.' },
};
export type ClaveFaq = keyof typeof FAQ;
