/** Curso «Ciberseguridad básica para tu empresa», módulo 4. Casos reales con fuente: INCIBE (017, caso real), Arup (Fortune, 17-5-2024) y Ferrari (Fortune, 27-7-2024). */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Casos reales publicados · Ejemplo inventado al final';
export default {
  casos: { nota, portada: ['Tres casos reales', 'Módulo 4 · Vídeo 1 de 2'], despedida: ['La voz ya no demuestra quién habla', 'Siguiente vídeo: cómo comprobarlo.'], tramos: [
    t('Con unos segundos de audio ya se puede imitar una voz. Y con unas fotos, una cara en una videollamada. Tres casos reales.', inicio),
    t('El primero lo cuenta INCIBE. Una empresa española. Un empleado recibe una llamada con la voz del director general.', ['', 'docu', 'Caso real del 017 (INCIBE)', 'Llamada con la voz del director general.\nReunión por teléfono con varios empleados: una auditoría urgente obliga a comprar una máquina.\nLa plantilla hace la transferencia al momento.\nEl director de verdad no sabía nada.', 'Fuente: INCIBE, casos reales del 017']),
    t('Después, una reunión por teléfono: hay una auditoría urgente y hay que comprar una máquina. Hacen la transferencia al momento. El director no sabía nada.', ['', 'marca', 'una auditoría urgente obliga a comprar una máquina'], ['Hacen la', 'marca', 'La plantilla hace la transferencia al momento']),
    t('El segundo, en Hong Kong, en dos mil veinticuatro. Un empleado de la ingeniería Arup entra en una videollamada con el director financiero y varios compañeros.', ['', 'docu', 'Arup, Hong Kong, 2024', 'Videollamada con el director financiero y varios compañeros.\nNinguno era real.\n15 transferencias: unos 25 millones de dólares.', 'Fuente: Fortune, 17-5-2024']),
    t('Ninguno era real. Hizo quince transferencias, unos veinticinco millones de dólares.', ['', 'marca', 'Ninguno era real.'], ['Hizo quince', 'marca', '15 transferencias: unos 25 millones de dólares.']),
    t('El tercero acaba bien. Un directivo de Ferrari recibe mensajes y una llamada con la voz y el acento de su consejero delegado.', ['', 'docu', 'Ferrari, Italia, 2024', 'Mensajes de WhatsApp y una llamada con la voz del consejero delegado.\nEl directivo pregunta qué libro le había recomendado días antes.\nCuelgan. Ferrari no pierde nada.', 'Fuente: Fortune, 27-7-2024', 'si']),
    t('Le nota algo raro y le hace una pregunta que solo el de verdad sabría: qué libro le había recomendado unos días antes. Cuelgan.', ['', 'marca', 'qué libro le había recomendado días antes']),
    t('Fíjate en lo que paró el fraude. No fue detectar la imitación. Fue comprobar algo que el impostor no podía saber.'),
    t('No intentes pillar el fallo en la voz o en la imagen. Cada vez se nota menos, y con prisa no te vas a fijar.'),
    t('Lo que funciona es comprobar por otro canal. Lo vemos en el siguiente vídeo.', fin),
  ] },
  comprobar: { nota: 'Ejemplo inventado', portada: ['Comprobar por otro canal', 'Módulo 4 · Vídeo 2 de 2'], despedida: ['Que no dependa del valor de cada uno', 'Ahora te toca: la lectura y la práctica.'], tramos: [
    t('Te llama la gerente, con su voz, desde un número que no conoces. Es un ejemplo inventado.', inicio),
    t('Pide una transferencia hoy, antes de las dos, a una cuenta que te manda por WhatsApp. Y que no lo comentes.', ['', 'docu', 'La llamada', '«Te llamo desde el móvil de un cliente, me he quedado sin batería. Necesito que hagas hoy una transferencia de 18.000 € a la cuenta que te mando por WhatsApp. No lo comentes todavía. Antes de las dos, por favor.»', 'Ejemplo inventado', 'no']),
    t('Autoridad, prisa y secreto. Y un número que no es el suyo.', ['', 'marca', 'No lo comentes todavía'], ['Y un número', 'marca', 'desde el móvil de un cliente']),
    t('Hay tres pasos. Primero, cortas con educación: te llamo yo en cinco minutos.', ['', 'lista', 'Comprobar por otro canal', [['Corta con educación.', '«Te llamo yo en cinco minutos.»'], ['Llama tú.', 'Al número que ya tenías guardado.'], ['Si no contesta, se espera.', 'Una operación de verdad aguanta una hora.']]], ['', 'paso', 0]),
    t('Segundo, llamas tú al número que ya tenías guardado. No al del WhatsApp, que lo controla el mismo que llama.', ['', 'paso', 1]),
    t('Tercero, si no contesta, se espera. Una operación de verdad aguanta una hora. Un engaño, no.', ['', 'paso', 2]),
    t('A quien es de verdad no le molesta que compruebes. Pero mejor que no dependa del valor de cada uno. Acordad unas reglas por escrito.', ['', 'lista', 'Reglas para acordar en la empresa', [['Nada de pagos solo por teléfono.', 'Ni por audio ni por videollamada.'], ['Dos firmas.', 'Por encima de una cifra.'], ['Una palabra clave.', 'Para peticiones urgentes de dirección.'], ['Cualquiera puede parar un pago.', 'Sin dar explicaciones.']]], ['', 'paso', 0]),
    t('Ningún pago se aprueba solo por teléfono. Los grandes, con dos firmas. Una palabra clave para las urgencias. Y cualquiera puede parar un pago si tiene dudas.', ['Los grandes', 'paso', 1], ['Una palabra', 'paso', 2], ['Y cualquiera', 'paso', 3]),
    t('Si ya has pagado, llama al banco enseguida para intentar retener la transferencia. Las primeras horas cuentan.'),
    t('Ahora te toca: en la práctica decides qué hacer con esta llamada.', fin),
  ] },
};
