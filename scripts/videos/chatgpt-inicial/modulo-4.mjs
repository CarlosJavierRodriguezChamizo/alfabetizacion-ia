/** Curso «Usar ChatGPT en tu trabajo», módulo 4. Respuestas reales de ChatGPT gratuito, sin sesión (17-12-2026). */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Ejemplo inventado · Respuestas reales de ChatGPT, sin retocar';
const CONTRATO = 'Contrato de mantenimiento de la cámara frigorífica. Cuota: 85 euros al mes, IVA no incluido. Incluye dos revisiones al año y la mano de obra de las averías en horario laborable, de lunes a viernes de 8:00 a 18:00. Las piezas se facturan aparte. Las salidas fuera de ese horario cuestan 120 euros cada una. Duración: un año, prorrogable automáticamente salvo aviso con un mes de antelación.';
const BUENA = 'Soy la encargada de un restaurante. Resume este contrato en cinco puntos: qué cubre, qué no cubre y se paga aparte, cuánto cuesta con IVA, cuánto dura y cómo se cancela. ';
export default {
  resumir: { nota, portada: ['Resumir un contrato', 'Módulo 4 · Vídeo 1 de 2'], despedida: ['Di para qué lo quieres', 'Siguiente vídeo: preguntar al documento y comprobar.'], tramos: [
    t('Un contrato, unas bases o un manual. ChatGPT los lee en segundos. Bien usado, te ahorra mucho tiempo. Mal usado, te deja tranquilo con un resumen que se ha saltado lo importante.', inicio),
    t('Un documento se adjunta con el signo más, junto a la caja de texto. Pero antes, mira qué lleva. Si tiene nombres, firmas o cuentas, no lo subas: copia solo lo que necesitas.', ['', 'pantalla', 'inicio-sin-sesion.png', 'ChatGPT, versión gratuita', 'Captura real · sin iniciar sesión'], ['', 'foco', 32.4, 47.5, 4.4, 7], ['Pero antes', 'sinfoco']),
    t('Un restaurante va a renovar el mantenimiento de su cámara frigorífica. Este es el contrato. Es inventado, y corto, para que se vea entero.', ['', 'ver', 'trabajo'], ['', 'clase', 'letra-menor'], ['', 'escribir', 'Resume este documento en dos líneas: «' + CONTRATO + '»', 5200]),
    t('Lo pedimos como casi cualquiera: resume este documento en dos líneas.', ['', 'subrayar', ['Resume este documento en dos líneas']]),
    t('La respuesta, real, es correcta. Pero si eres quien paga, te falta lo que más importa: cuánto cuesta de verdad, con el IVA.', ['', 'contestar', 'm4-resumen-corto', 'no'], ['Pero si eres', 'senalar', '85 €/mes + IVA']),
    t('Vamos otra vez, diciendo quién eres y para qué lo quieres. Soy la encargada de un restaurante. Resume este contrato en cinco puntos: qué cubre, qué no, cuánto cuesta con IVA, cuánto dura y cómo se cancela.', ['', 'limpiar'], ['', 'clase', 'letra-menor'], ['Soy la encargada', 'escribir', BUENA, 6000]),
    t('Y una frase que importa mucho: si algo no aparece, dímelo.', ['', 'escribir', 'Si algo no aparece, dímelo. Contrato: «' + CONTRATO + '»', 2400], ['', 'subrayar', ['Si algo no aparece, dímelo.']]),
    t('Ahora el resumen va por lo que te importa. Y hace la cuenta: ciento dos euros con ochenta y cinco al mes, con el IVA.', ['', 'contestar', 'm4-resumen-bueno', 'si'], ['Y hace la cuenta', 'senalar', 'Total mensual: 102,85 € (IVA incluido).']),
    t('Y gracias a la última frase, avisa de lo que el contrato no dice: cómo se comunica la cancelación, o si hay penalización.', ['avisa', 'senalar', 'No se especifica cómo debe comunicarse la cancelación'], ['o si hay', 'senalar', 'Tampoco se indica si existe alguna penalización']),
    t('Sin esa frase, a lo mejor te lo habría contado igual, inventado. En el siguiente vídeo, cómo comprobar el resumen.', fin),
  ] },
  comprobar: { nota, portada: ['Preguntar al documento y comprobar', 'Módulo 4 · Vídeo 2 de 2'], despedida: ['Las cifras, en el original', 'Ahora te toca: la lectura y la práctica.'], tramos: [
    t('Después del resumen, puedes seguir preguntando en el mismo chat. Y hay una forma de preguntar que te deja comprobarlo todo en un momento.', inicio),
    t('Se pide la frase exacta. ¿Cuánto cuesta una avería un sábado? Copia la frase exacta del contrato.', ['', 'ver', 'trabajo'], ['', 'escribir', '¿Cuánto cuesta una avería un sábado? Copia la frase exacta del contrato.', 3200]),
    t('Y contesta con una sola frase, entre comillas: las salidas fuera de ese horario cuestan ciento veinte euros cada una.', ['', 'contestar', 'm4-frase-exacta', 'si']),
    t('Ahora vas al original y la buscas. Está, palabra por palabra.', ['', 'docu', 'El contrato', CONTRATO, 'Ejemplo inventado'], ['Está', 'marca', 'Las salidas fuera de ese horario cuestan 120 euros cada una.']),
    t('Lo mismo con las cifras del resumen, una por una. Ochenta y cinco euros al mes: está.', ['Ochenta', 'marca', '85 euros al mes']),
    t('Dos revisiones al año, de lunes a viernes de ocho a seis: está.', ['', 'marca', 'dos revisiones al año'], ['de lunes', 'marca', 'de lunes a viernes de 8:00 a 18:00']),
    t('Y un mes de aviso para que no se renueve: está.', ['', 'marca', 'aviso con un mes de antelación']),
    t('Las cuentas, con la calculadora: ochenta y cinco más el veintiuno por ciento son ciento dos con ochenta y cinco. Cuadra.', ['Cuadra', 'pie', '85 € + 21 % de IVA = 102,85 €. Cuadra.']),
    t('Si algo no cuadra, ve al original, no a ChatGPT. Preguntarle si está seguro no es comprobar: puede pedir perdón y cambiar un dato bueno por uno malo.', ['', 'pie', 'Si algo no cuadra, ve al original.']),
    t('Y para decidir algo importante, como firmar o reclamar, el resumen sirve para llegar antes a lo que hay que leer. No para dejar de leerlo.'),
    t('Ahora te toca: en la práctica compruebas el resumen de otro contrato.', fin),
  ] },
};
