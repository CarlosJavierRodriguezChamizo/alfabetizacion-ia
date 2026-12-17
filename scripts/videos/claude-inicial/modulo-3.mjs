/** Curso «Usar Claude en tu trabajo», módulo 3. Respuestas reales de Claude (Sonnet 5.5, chat de incógnito, 17-12-2026). */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Ejemplo inventado · Respuestas reales de Claude, sin retocar';
const CORREO = 'Buenos días. La reforma del baño tenía que estar terminada hace dos semanas. Nadie me ha avisado del retraso y llevo todo este tiempo duchándome en casa de mi hermana. Si no está acabada esta semana, no pienso pagar el último plazo.';
const PIDE = 'Contesta a este cliente de una empresa de reformas, molesto porque la obra de su baño se ha retrasado y nadie le avisó. Terminamos el viernes que viene. Pedimos disculpas por no haberle avisado. No hay descuento, y el último plazo se paga al terminar. Seis líneas, de usted y sin frases hechas.';
export default {
  contestar: { nota, portada: ['Contestar a un cliente molesto', 'Módulo 3 · Vídeo 1 de 2'], despedida: ['Lo que se decide, lo pones tú', 'Siguiente vídeo: revisar antes de enviar.'], tramos: [
    t('Escribir es lo que mejor hace Claude, y contestar correos es lo que más se usa. Vamos con uno difícil: un cliente enfadado.', inicio),
    t('Una empresa de reformas recibe este correo. Es inventado. El cliente lleva dos semanas esperando su baño y amenaza con no pagar el último plazo.', ['', 'docu', 'Correo recibido', CORREO, 'Ejemplo inventado · sin nombre ni datos del cliente']),
    t('Primero, como lo haría casi cualquiera: «Contesta a este cliente», y el correo debajo. Sin su nombre ni sus datos.', ['', 'ver', 'trabajo'], ['', 'escribir', 'Contesta a este cliente.\n\n' + CORREO, 2600]),
    t('Esta es la respuesta real. Larga, y llena de huecos entre corchetes: el motivo del retraso, la fecha, el nombre.', ['', 'contestar', 'm3-sin-decidir', 'no'], ['llena de huecos', 'senalar', '[motivo: por ejemplo, entrega tardía del plato de ducha / mampara / baja de un operario]']),
    t('Y además promete cosas que nadie ha decidido. Que alguien le llamará cada día. Que el último plazo se paga cuando el cliente dé su conformidad.', ['Que alguien', 'senalar', 'le llamará cada día para contarle cómo va la obra'], ['Que el último plazo', 'senalar', 'y lo pagaremos cuando usted dé su conformidad con el trabajo']),
    t('Y hasta deja abierta una compensación. Claude avisa de que los corchetes los tienes que rellenar tú. Pero si envías esto con prisas, la empresa queda comprometida.', ['', 'senalar', 'Además, queremos compensarle por las molestias con']),
    t('Lo que se decide, lo decides tú, y va en la petición: cuándo se termina, qué pasa con el pago y si hay compensación.', ['', 'lista', 'Antes de pedir la respuesta, decide', [['Cuándo se termina de verdad.'], ['Qué pasa con el último plazo.'], ['Si hay compensación, o no.']]], ['', 'paso', 0], ['qué pasa con el pago', 'paso', 1], ['y si hay', 'paso', 2]),
    t('Ahora, la petición completa: terminamos el viernes que viene, pedimos disculpas, no hay descuento, y el último plazo se paga al terminar. Seis líneas, de usted y sin frases hechas.', ['', 'ver', 'trabajo'], ['', 'limpiar'], ['', 'escribir', PIDE + '\n\n' + CORREO, 5200]),
    t('La respuesta real. Corta, con la disculpa, la fecha y lo del pago. Sin promesas de más.', ['', 'contestar', 'm3-decidido', 'si'], ['con la disculpa', 'senalar', 'Le pedimos disculpas por no haberlo hecho.']),
    t('Y fíjate en la nota del final: Claude ha visto que el viernes que viene puede caer en Navidad, y te aconseja poner la fecha exacta. Buen consejo.', ['', 'senalar', 'conviene confirmar que se trabaja ese día']),
    t('Solo queda poner tu nombre en el hueco y leerlo una vez más. Lo vemos en el siguiente vídeo.', fin),
  ] },
  revisar: { nota, portada: ['Revisar antes de enviar', 'Módulo 3 · Vídeo 2 de 2'], despedida: ['Lo que envías lo firmas tú', 'Ahora te toca: la lectura y la práctica.'], tramos: [
    t('Claude escribe muy seguro, aunque se equivoque o se invente algo. Por eso, antes de enviar, hay que leerlo entero. Se tarda un minuto, y busca tres cosas.', inicio),
    t('Primera: datos que no le diste. Una fecha, un precio o una promesa que no estaban en tu petición. En la primera respuesta del vídeo anterior había varias.', ['', 'lista', 'Antes de enviar, busca', [['Datos que no le diste.', 'Fechas, precios o promesas.'], ['Frases que tú no dirías.', 'Las que suenan a plantilla.'], ['Lo que falta.', 'La fecha, lo que tiene que hacer el cliente.']]], ['', 'paso', 0]),
    t('Segunda: frases que tú no dirías. «Lamentamos profundamente las molestias ocasionadas» suena a plantilla. Cámbialas por las tuyas.', ['', 'paso', 1]),
    t('Y tercera: lo que falta. ¿Está la fecha? ¿Está lo que tiene que hacer el cliente? ¿Está tu nombre, o sigue el hueco entre corchetes?', ['', 'paso', 2]),
    t('El tono también se pide con palabras corrientes: más cercano, más firme pero educado, como si hablaras con un compañero. Y si conoces a quien lo va a leer, díselo.', ['', 'paso', -1], ['', 'pie', 'El tono, con palabras corrientes.']),
    t('Para textos tuyos hay una petición muy útil: corrige las faltas y las frases largas, sin cambiar el contenido. Te lo devuelve mejor escrito, sin inventar.', ['', 'docu', 'Peticiones para textos propios', 'Déjalo en la mitad sin perder las fechas ni los importes.\nEstas son mis notas de la reunión. Pásalas a una lista de tareas con quién hace qué.\nCorrige las faltas y las frases largas. No cambies el contenido.', 'Para copiar'], ['corrige las faltas', 'marca', 'Corrige las faltas y las frases largas. No cambies el contenido.']),
    t('Y si le pides algo largo en un documento, como una circular, Claude puede crearlo aparte, para copiarlo o descargarlo. En el chat de incógnito no puede, y te lo avisa: te deja el texto en la conversación.'),
    t('Pase lo que pase, lo que envías lo firmas tú, no Claude.', ['', 'pie', 'Lo que envías lo firmas tú.']),
    t('Ahora te toca: en la práctica preparas la respuesta a este mismo cliente.', fin),
  ] },
};
