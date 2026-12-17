/** Curso «Usar ChatGPT en tu trabajo», módulo 3. Respuestas reales de ChatGPT gratuito, sin sesión (17-12-2026). */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Ejemplo inventado · Respuestas reales de ChatGPT, sin retocar';
const CORREO = '«Hola. Encargué un sofá hace cinco semanas y me dijeron que tardaría tres. Nadie me ha avisado de nada y he tenido que llamar yo dos veces. Si no llega esta semana, quiero que me devolváis la señal.»';
const SIN = 'Contesta a este cliente de una tienda de muebles: ' + CORREO;
const CON1 = 'Contesta a este cliente de una tienda de muebles, molesto por un retraso. El sofá llega el martes que viene. Pedimos disculpas por no haberle avisado. No hay descuento, y si no llega el martes le devolvemos la señal. ';
const CON2 = 'Seis líneas, de usted y sin frases hechas. Su correo: ' + CORREO;
export default {
  contestar: { nota, portada: ['Contestar a un cliente molesto', 'Módulo 3 · Vídeo 1 de 2'], despedida: ['Lo que se decide va en la petición', 'Siguiente vídeo: revisar antes de enviar.'], tramos: [
    t('Escribir es lo que mejor hace ChatGPT. Y contestar a un cliente molesto es donde más ayuda, y donde más cuidado hay que tener.', inicio),
    t('Una tienda de muebles recibe este correo. El sofá iba a tardar tres semanas y lleva cinco. Es inventado, y no lleva el nombre de nadie.', ['', 'ver', 'trabajo'], ['', 'clase', 'letra-menor'], ['', 'escribir', SIN, 5200]),
    t('Pedimos solo esto: contesta a este cliente. Nada más.', ['', 'subrayar', ['Contesta a este cliente de una tienda de muebles']]),
    t('La respuesta, real, suena bien. Pide disculpas y entiende el enfado. Pero mira lo que promete.', ['', 'contestar', 'm3-sin-decidir', 'no']),
    t('Primero: «vamos a reclamar una fecha de entrega». No da ninguna, porque no se la hemos dado.', ['', 'senalar', 'reclamar una fecha de entrega definitiva']),
    t('Y después: «buscaremos una solución, incluida la devolución de la señal si corresponde». ¿Corresponde o no? Eso lo decide la tienda, no ChatGPT.', ['', 'senalar', 'incluida la devolución de la señal si corresponde']),
    t('Lo que decides tú tiene que ir en la petición. Si no lo pones, lo rellena con algo que suene bien.'),
    t('Vamos otra vez, con las decisiones tomadas. El sofá llega el martes. Pedimos disculpas por no haber avisado. No hay descuento, y si no llega el martes, devolvemos la señal.', ['', 'limpiar'], ['', 'clase', 'letra-menor'], ['', 'escribir', CON1, 7000]),
    t('Y el formato: seis líneas, de usted, y sin frases hechas.', ['', 'escribir', CON2, 4200], ['', 'subrayar', ['Seis líneas, de usted y sin frases hechas.']]),
    t('Ahora la respuesta dice lo que hay: llega el martes, no hay descuento, y si no llega, se devuelve la señal.', ['', 'contestar', 'm3-decidido', 'si'], ['llega el martes', 'senalar', 'su sofá llegará el próximo martes'], ['y si no llega', 'senalar', 'le devolveremos íntegramente la señal']),
    t('Es mucho mejor. Pero todavía no está para enviar. En el siguiente vídeo, cómo revisarla.', fin),
  ] },
  revisar: { nota, portada: ['Revisar antes de enviar', 'Módulo 3 · Vídeo 2 de 2'], despedida: ['Lo que envías lo firmas tú', 'Ahora te toca: la lectura y la práctica.'], tramos: [
    t('ChatGPT escribe muy seguro, aunque se equivoque. Por eso, antes de enviar, se lee entero buscando tres cosas.', inicio),
    t('Datos que no le diste. Frases que tú no dirías. Y lo que falta.', ['', 'lista', 'Antes de enviar', [['Datos que no le diste.', 'Una fecha, un precio, una promesa.'], ['Frases que tú no dirías.', 'Las que suenan a plantilla.'], ['Lo que falta.', 'La fecha, lo que tiene que hacer el cliente.']]], ['', 'paso', 0], ['Frases', 'paso', 1], ['Y lo que falta', 'paso', 2]),
    t('Volvemos a la respuesta de la tienda de muebles, la de las decisiones tomadas.', ['', 'ver', 'trabajo'], ['', 'clase', 'letra-menor'], ['', 'escribir', CON1 + CON2, 1200], ['', 'contestar', 'm3-decidido', 'si']),
    t('Primero, datos que no le diste. Pone que devolverá íntegramente la señal. Nosotros solo dijimos devolver la señal. Seguramente es lo mismo, pero compruébalo antes de prometerlo.', ['Pone', 'senalar', 'le devolveremos íntegramente la señal']),
    t('Segundo, frases que tú no dirías. Le pedimos que no usara frases hechas, y aun así cierra con «disculpe las molestias ocasionadas». Y ya había pedido perdón.', ['y aun así', 'senalar', 'disculpe las molestias ocasionadas']),
    t('Y firma «Atención al Cliente». Si sois tres personas en la tienda, mejor tu nombre.', ['', 'senalar', 'Atención al Cliente']),
    t('Tercero, lo que falta. Está la fecha, el descuento y la señal. ¿Falta algo? A qué hora llega el martes, o si alguien le va a llamar. Eso solo lo sabes tú.'),
    t('Se arregla en un momento: quitas una frase, cambias la firma y añades la hora. Y ya se puede enviar.'),
    t('Esto vale para cualquier texto: un aviso a la plantilla o un mensaje a un proveedor. Y con lo que escribes tú, pide esto: corrige las faltas y no cambies el contenido.', ['Y con lo que', 'docu', 'Para tus propios textos', 'Corrige las faltas y las frases largas. No cambies el contenido.', 'Una petición para guardar']),
    t('Lo que envías lo firmas tú, no ChatGPT. Ahora te toca: en la práctica contestas al cliente del sofá con tus decisiones.', fin),
  ] },
};
