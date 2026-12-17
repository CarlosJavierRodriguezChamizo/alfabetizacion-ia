/** Curso «Usar Claude en tu trabajo», módulo 4. Respuestas reales de Claude (Sonnet 5.5, chat de incógnito, 17-12-2026). */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Contrato inventado · Respuestas reales de Claude, sin retocar';
const DOC = 'Contrato de servicio de limpieza. Precio: 380 euros al mes, IVA no incluido. Se limpian las aulas y los baños lunes, miércoles y viernes, de 21 a 23 horas. Incluye los productos de limpieza. La limpieza de cristales exteriores se cobra aparte, a 60 euros cada vez. Duración: 12 meses, que se renuevan solos por otros 12 si nadie avisa con dos meses de antelación. Si se cancela antes de tiempo, se paga la mitad de las mensualidades que falten.';
const PIDE = 'Llevo la administración de una academia de idiomas. Resume este contrato de limpieza en cinco puntos: qué cubre, qué no cubre, cuánto cuesta, cuánto dura y cómo se cancela. Si algo no aparece, dímelo.';
export default {
  resumir: { nota, portada: ['Resumir un contrato', 'Módulo 4 · Vídeo 1 de 2'], despedida: ['Di para qué lo quieres', 'Siguiente vídeo: preguntar al documento y comprobar.'], tramos: [
    t('Un contrato, las bases de una subvención, el manual de una máquina. Claude los lee en segundos. Pero un resumen solo sirve si dice lo que a ti te importa.', inicio),
    t('Antes de adjuntar nada, mira qué hay dentro. Si lleva nombres, firmas o datos bancarios, no lo subas: copia solo las cláusulas que necesitas.', ['', 'lista', 'Antes de adjuntar', [['¿Lleva nombres o firmas?'], ['¿Lleva datos bancarios o personales?'], ['Si los lleva, copia solo las cláusulas que necesitas.']]], ['', 'paso', 0], ['no lo subas', 'paso', 1], ['copia solo', 'paso', 2]),
    t('Este contrato de limpieza es inventado y no tiene datos de nadie. Primero, la petición de siempre: «Resume este documento».', ['', 'ver', 'trabajo'], ['', 'clase', 'letra-menor'], ['', 'escribir', 'Resume este documento.\n\n' + DOC, 3000]),
    t('La respuesta real. Con un contrato tan corto, el resumen sale completo: el precio, los días, lo que se paga aparte, la renovación y la cancelación.', ['', 'contestar', 'm4-resumen-corto', 'si'], ['la renovación', 'senalar', 'Se renueva automáticamente por otros 12 si nadie avisa con al menos dos meses de antelación.']),
    t('Pero con un contrato de diez páginas, «resúmelo» puede saltarse justo lo que te importa. Por eso es mejor decir para qué lo quieres.'),
    t('Pedimos lo mismo con contexto: llevo la administración de una academia. Cinco puntos: qué cubre, qué no cubre, cuánto cuesta, cuánto dura y cómo se cancela.', ['', 'limpiar'], ['', 'escribir', PIDE, 4000]),
    t('Y la frase más importante: si algo no aparece, dímelo.', ['', 'subrayar', ['Si algo no aparece, dímelo.']]),
    t('La respuesta real. Los cinco puntos, y el precio con IVA calculado.', ['', 'contestar', 'm4-resumen-bueno', 'si'], ['con IVA', 'senalar', 'Con el 21 % serían unos 459,80 € al mes.']),
    t('Y gracias a esa última frase, una lista de lo que el contrato no dice: la fecha de inicio, cómo se paga, cómo hay que avisar para no renovar.', ['', 'senalar', 'Cómo hay que avisar de la no renovación (por escrito, burofax, correo).']),
    t('Eso es lo que más vale de un resumen: saber qué falta antes de firmar.', fin),
  ] },
  comprobar: { nota, portada: ['Preguntar al documento y comprobar', 'Módulo 4 · Vídeo 2 de 2'], despedida: ['La frase exacta, y al original', 'Ahora te toca: la lectura y la práctica.'], tramos: [
    t('Después del resumen, puedes seguir preguntando en el mismo chat. Y hay una forma de preguntar que te deja comprobarlo todo en un momento.', inicio),
    t('Preguntamos: ¿hay alguna penalización? Copia la frase exacta.', ['', 'ver', 'trabajo'], ['', 'escribir', '¿Hay alguna penalización? Copia la frase exacta.', 2600]),
    t('La respuesta real. Te da la frase entre comillas. Así la buscas en el original y ves si dice eso.', ['', 'contestar', 'm4-frase-exacta', 'si'], ['Te da la frase', 'senalar', 'Si se cancela antes de tiempo, se paga la mitad de las mensualidades que falten.']),
    t('Y hace la cuenta con un ejemplo: con ocho meses pendientes, mil quinientos veinte euros más IVA. Cuatro por trescientos ochenta. Está bien.', ['', 'senalar', '1.520 € más IVA']),
    t('Aun así, el resumen se comprueba. Tres pasos, siempre los mismos.', ['', 'lista', 'Comprobar un resumen', [['Busca las cifras en el original.', 'Importes, plazos y fechas, uno por uno.'], ['Busca lo que falta.', 'Renovaciones, penalizaciones, exclusiones.'], ['Si algo no cuadra, ve al original.', 'Preguntarle «¿seguro?» no es comprobar.']]], ['', 'paso', 0]),
    t('Primero, busca las cifras en el original: importes, plazos y fechas, uno por uno.'),
    t('Segundo, busca lo que falta. Pregúntate qué te dolería que se hubiera dejado: renovaciones, penalizaciones, exclusiones.', ['', 'paso', 1]),
    t('Y tercero, si algo no cuadra, ve al original, no a Claude. Preguntarle «¿seguro?» no es comprobar.', ['', 'paso', 2]),
    t('Para decidir algo importante, como firmar, reclamar o pedir una ayuda, el resumen sirve para llegar antes a lo que hay que leer. No para dejar de leerlo.', ['', 'paso', -1], ['', 'pie', 'El resumen te lleva a lo que hay que leer.']),
    t('Ahora te toca: en la práctica compruebas un resumen al que le faltan cosas.', fin),
  ] },
};
