/** Curso «Usar ChatGPT en tu trabajo», módulo 6. Respuestas reales de ChatGPT gratuito, sin sesión (17-12-2026). */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Ejemplo inventado · Respuestas reales de ChatGPT, sin retocar';
const P1 = 'Tengo una peluquería. Escribe respuestas cortas, de tú, para WhatsApp, a estas cinco preguntas: ¿Qué horario tenéis? ¿Puedo cancelar mi cita? ¿Cómo se paga? ¿Hacéis queratina? ¿Abrís los lunes? ';
const P2 = 'Usa solo estos datos: abrimos de martes a sábado de 9:30 a 19:30; se cancela con 24 horas de antelación; aceptamos tarjeta y Bizum; no hacemos tratamientos de queratina.';
const MENSAJE = 'Hola, soy Andrés Molina Pardo, mi móvil es el 611 222 333. Me hice daño en la rodilla jugando al pádel, me sigue doliendo al bajar escaleras y quería saber si me podríais ver esta semana.';
const LIMPIA = 'Trabajo en una clínica de fisioterapia. Un paciente nos pide por WhatsApp una cita esta semana por una lesión. Escribe una respuesta amable y corta, de tú, que le ofrezca cita el jueves a las 17:00 o el viernes a las 10:00. Sin dar consejos médicos.';
export default {
  tipo: { nota, portada: ['Respuestas tipo', 'Módulo 6 · Vídeo 1 de 2'], despedida: ['Con vuestros datos, revisadas y guardadas', 'Siguiente vídeo: contestar sin pegar datos.'], tramos: [
    t('En atención al cliente se repiten las mismas preguntas: el horario, cómo se paga, si se puede cancelar. Las respuestas se pueden preparar una vez, y dejarlas listas.', inicio),
    t('Una peluquería pide respuestas para cinco preguntas: cortas, de tú, para WhatsApp.', ['', 'ver', 'trabajo'], ['', 'clase', 'letra-menor'], ['', 'escribir', P1, 4600]),
    t('Y lo más importante: usa solo estos datos. El horario, el plazo para cancelar, cómo se paga, y lo que no hacen.', ['', 'escribir', P2, 4600], ['', 'subrayar', ['Usa solo estos datos']]),
    t('Si no le das los datos, se los inventa. Un horario que suena normal, y que no es el vuestro.'),
    t('Esta es la respuesta, real. Cinco respuestas cortas, con los datos que le dimos.', ['', 'contestar', 'm6-respuestas-tipo', 'si']),
    t('Una por una. El horario, bien. Cancelar con veinticuatro horas, bien. Tarjeta o Bizum, bien.', ['El horario', 'senalar', 'Abrimos de martes a sábado, de 9:30 a 19:30.'], ['Cancelar', 'senalar', 'con al menos 24 horas de antelación'], ['Tarjeta', 'senalar', 'Puedes pagar con tarjeta o Bizum.']),
    t('La de la queratina dice «de momento no hacemos». Nosotros no dijimos «de momento». Suena a que pronto sí. Quita esas dos palabras.', ['', 'senalar', 'De momento no hacemos tratamientos de queratina.']),
    t('Y la de los lunes dice que estáis cerrados. No se lo dijimos, pero se deduce del horario. Esa vale.', ['', 'senalar', 'Los lunes estamos cerrados.']),
    t('Revisadas una vez, se guardan en un documento compartido. A partir de ahí, ya no hace falta ChatGPT para esas preguntas: se copian y se pegan.'),
    t('En el siguiente vídeo, los mensajes que se salen de lo normal.', fin),
  ] },
  mensaje: { nota, portada: ['Contestar sin pegar datos', 'Módulo 6 · Vídeo 2 de 2'], despedida: ['Decide una persona', 'Ahora te toca: la lectura y la práctica.'], tramos: [
    t('A veces llega un mensaje que se sale de lo normal, y quieres ayuda para contestarlo. Antes de pegarlo, hay que quitar todo lo que identifica a la persona.', inicio),
    t('Qué se quita: nombre, teléfono, correo y dirección. Números de pedido o de factura. Y datos de salud, de pago o de su familia.', ['', 'lista', 'Antes de pegar, quita', [['Nombre, teléfono, correo y dirección.'], ['Número de pedido, de cliente o de factura.'], ['Datos de salud, de pago o de su familia.']]], ['', 'paso', 0], ['Números', 'paso', 1], ['Y datos', 'paso', 2]),
    t('A una clínica de fisioterapia le llega este WhatsApp. El mensaje y la persona son inventados.', ['', 'docu', 'El mensaje que llega', MENSAJE, 'Ejemplo inventado']),
    t('Fuera el nombre. Fuera el teléfono.', ['Fuera el nombre', 'cambia', 'soy Andrés Molina Pardo', 'soy un paciente'], ['Fuera el teléfono', 'cambia', 'mi móvil es el 611 222 333', '(sin teléfono)']),
    t('Y lo de la rodilla también es un dato de salud. Para contestar basta con decir que es por una lesión.', ['', 'cambia', 'Me hice daño en la rodilla jugando al pádel, me sigue doliendo al bajar escaleras', 'Tengo una lesión']),
    t('Lo que queda es lo que pide: una cita esta semana. Con eso, ChatGPT ya puede ayudar.', ['', 'marca', 'si me podríais ver esta semana']),
    t('Pedimos una respuesta corta, de tú, con dos citas posibles, y sin consejos médicos.', ['', 'ver', 'trabajo'], ['', 'clase', 'letra-menor'], ['', 'escribir', LIMPIA, 5200], ['sin consejos', 'subrayar', ['Sin dar consejos médicos.']]),
    t('La respuesta, real, ofrece las dos citas y no da ningún consejo. Se puede enviar, después de leerla.', ['', 'contestar', 'm6-sin-datos', 'si'], ['ofrece las dos', 'senalar', 'este jueves a las 17:00 o el viernes a las 10:00']),
    t('Y ahora, lo que no se le deja a ChatGPT. Decidir: si se devuelve el dinero o se hace una excepción, lo decide una persona.', ['', 'lista', 'Lo que no se le deja', [['Decidir.', 'Devoluciones, excepciones, bajas.'], ['Contestar sin que nadie lo lea.', 'Nada sale sin leer.'], ['Lo delicado.', 'Una queja grave, una amenaza, la salud.']]], ['Decidir', 'paso', 0]),
    t('Contestar sin que nadie lo lea: ninguna respuesta sale sin que la lea quien la envía.', ['', 'paso', 1]),
    t('Y lo delicado: una queja grave, una amenaza o un tema de salud se tratan con calma, y con quien corresponda.', ['', 'paso', 2]),
    t('Una última cosa. Si en vuestra web o en vuestro WhatsApp contesta un asistente automático, los clientes tienen que saber que hablan con una máquina. Lo pide la ley europea de inteligencia artificial.', ['', 'paso', -1], ['los clientes', 'pie', 'Si contesta una máquina, se dice.']),
    t('Ahora te toca: en la práctica preparas un mensaje para pegarlo sin datos.', fin),
  ] },
};
