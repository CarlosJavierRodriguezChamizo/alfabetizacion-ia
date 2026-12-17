/** Curso «Usar Claude en tu trabajo», módulo 6. Respuestas reales de Claude (Sonnet 5.5, chat de incógnito, 17-12-2026). */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Ejemplo inventado · Respuestas reales de Claude, sin retocar';
const TIPO = 'Tengo una tienda de bicicletas. Escribe respuestas cortas, de tú, a estas cinco preguntas. Usa solo estos datos: abrimos de lunes a sábado de 10 a 14 y de 17 a 20; las reparaciones tardan dos o tres días; la primera revisión es gratis; aceptamos tarjeta y Bizum; no alquilamos bicis.\n\n1. ¿Qué horario tenéis?\n2. ¿Cuánto tardáis en arreglar una bici?\n3. ¿La revisión cuesta algo?\n4. ¿Puedo pagar con Bizum?\n5. ¿Alquiláis bicis para el fin de semana?';
const ORIGINAL = 'Hola, soy Javier Morales Prieto. Dejé mi bici a reparar el lunes (resguardo 2318) y tenía que recogerla mañana, pero me han ingresado en el hospital por una apendicitis y no podré ir hasta la semana que viene. ¿Me la podéis guardar? Mi móvil es el 698 765 432.';
const LIMPIO = 'Un cliente no puede recoger mañana su bici reparada por un imprevisto y pide que se la guardemos hasta la semana que viene. Se la guardamos sin coste. Escribe una respuesta corta y amable para WhatsApp, de tú.';
export default {
  tipo: { nota, portada: ['Respuestas tipo', 'Módulo 6 · Vídeo 1 de 2'], despedida: ['Con vuestros datos, y se guardan', 'Siguiente vídeo: contestar sin pegar datos.'], tramos: [
    t('En atención al cliente se repiten las mismas preguntas: el horario, los plazos, cómo se paga. Claude te ayuda a preparar buenas respuestas para todas, de una vez.', inicio),
    t('Una tienda de bicis hace la lista de las preguntas que más le hacen. Y pide respuestas cortas, de tú.', ['', 'ver', 'trabajo'], ['', 'clase', 'letra-menor'], ['', 'escribir', TIPO, 5200]),
    t('Lo importante es esto: usa solo estos datos. El horario, los plazos, la revisión, cómo se paga y que no se alquilan bicis. Lo que no le des, lo inventará.', ['', 'subrayar', ['Usa solo estos datos:']]),
    t('La respuesta real. Cinco respuestas cortas, y todas con los datos que le dimos.', ['', 'contestar', 'm6-respuestas-tipo', 'si'], ['todas con los datos', 'senalar', 'Abrimos de lunes a sábado, de 10 a 14 y de 17 a 20.']),
    t('En la última añade un «si necesitas algo más, dinos». No lo pedimos, pero no compromete a nada. Eso sí, léelas todas una vez.', ['', 'senalar', 'Si necesitas algo más, dinos y te ayudamos.']),
    t('Revisadas, se guardan en un documento compartido. A partir de ahí, ya no hace falta Claude para esas preguntas: se copian.', ['', 'lista', 'Respuestas tipo', [['Con vuestros datos reales.', 'Lo que no le des, lo inventa.'], ['Revisadas una vez.'], ['Guardadas en un documento compartido.', 'Y se copian.']]], ['', 'paso', 2]),
    t('Claude tiene también Proyectos, donde se dejan instrucciones y documentos para no repetirlos en cada chat. Los verás en el curso de nivel intermedio.', fin),
  ] },
  mensaje: { nota, portada: ['Contestar sin pegar datos', 'Módulo 6 · Vídeo 2 de 2'], despedida: ['Decide una persona', 'Ahora te toca: la lectura y la práctica.'], tramos: [
    t('Cuando un mensaje se sale de lo normal, puedes pedir ayuda para contestarlo. Pero antes de pegarlo, hay que limpiarlo.', inicio),
    t('Llega este WhatsApp a la tienda de bicis. Es inventado. Mira todo lo que lleva.', ['', 'docu', 'Mensaje recibido', ORIGINAL, 'Ejemplo inventado']),
    t('El nombre y los apellidos. El número de resguardo. El teléfono.', ['', 'marca', 'Javier Morales Prieto'], ['El número', 'marca', 'resguardo 2318'], ['El teléfono', 'marca', '698 765 432']),
    t('Y un dato de salud: que está en el hospital por una apendicitis. Para contestar, no hace falta nada de eso.', ['', 'marca', 'me han ingresado en el hospital por una apendicitis']),
    t('Lo que sí hace falta es lo que pide: recoger la bici la semana que viene en vez de mañana. Y lo que decide la tienda: se la guardamos sin coste.', ['', 'ver', 'trabajo'], ['', 'escribir', LIMPIO, 4400]),
    t('La respuesta real, lista para WhatsApp.', ['', 'contestar', 'm6-sin-datos', 'si'], ['', 'senalar', 'Te guardamos la bici sin ningún coste hasta la semana que viene.']),
    t('Pero mira esto: «avísanos un día antes si puedes». No lo hemos pedido. Puede que te parezca bien, o no. Lo decides tú antes de enviarlo.', ['', 'senalar', 'avísanos un día antes si puedes']),
    t('Y eso nos lleva a lo que nunca se deja en manos de Claude.', ['', 'lista', 'Lo que no se le deja', [['Decidir.', 'Devoluciones, excepciones o bajas: una persona.'], ['Contestar sin que nadie lo lea.', 'Nada sale sin leer.'], ['Lo delicado.', 'Quejas graves, amenazas o salud, con calma.']]], ['', 'paso', 0]),
    t('Decidir: si se devuelve el dinero, si se hace una excepción. Eso lo decide una persona.'),
    t('Contestar sin que nadie lo lea. Ninguna respuesta sale sin que la lea quien la envía.', ['', 'paso', 1]),
    t('Y lo delicado: una queja grave, una amenaza o un tema de salud se tratan con calma y con quien corresponda.', ['', 'paso', 2]),
    t('Y si en vuestra web hay un asistente que contesta solo a los clientes, tienen que saber que hablan con una máquina. Lo exige la ley europea de inteligencia artificial.', ['', 'paso', -1], ['', 'pie', 'Si contesta una máquina, el cliente lo sabe.']),
    t('Ahora te toca: en la práctica limpias este mismo mensaje.', fin),
  ] },
};
