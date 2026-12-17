/** Curso «Usar Claude en tu trabajo», módulo 2. Respuestas reales de Claude (Sonnet 5.5, chat de incógnito, 17-12-2026). */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Ejemplo inventado · Respuestas reales de Claude, sin retocar';
const A = 'Trabajo en una clínica dental. ', B = 'Escribe un aviso para la sala de espera, para pacientes mayores: ', C = 'desde el 1 de febrero abrimos los sábados por la mañana, de 9 a 14. ', D = 'Cuatro líneas, de usted, letra grande y sin palabras en inglés.';
export default {
  peticion: { nota, portada: ['La misma petición, dos veces', 'Módulo 2 · Vídeo 1 de 2'], despedida: ['Contexto, tarea, material y formato', 'Siguiente vídeo: corregir sin empezar de cero.'], tramos: [
    t('Claude no sabe nada de tu empresa ni de tus clientes. Solo sabe lo que le escribes. Vamos a verlo con una clínica dental que tiene que avisar de un horario nuevo.', inicio),
    t('Primero, como lo escribiría casi cualquiera: «Escribe un aviso para los pacientes».', ['', 'ver', 'trabajo'], ['', 'escribir', 'Escribe un aviso para los pacientes.', 1800]),
    t('Esta es la pantalla real. Claude no escribe el aviso: te pregunta de qué es, y te da unas opciones para elegir.', ['', 'pantalla', 'm2-corta.png', 'Claude pregunta antes de escribir', 'Captura real · chat de incógnito'], ['', 'foco', 24.5, 33.3, 35.6, 46.2]),
    t('No es un fallo suyo. Le falta todo: quién eres, para quién es y qué ha pasado. Si te pregunta a menudo, es una pista de que a tus peticiones les falta algo.', ['', 'sinfoco']),
    t('Vamos a pedirlo otra vez, en un chat nuevo, con cuatro partes. Contexto, quién eres: trabajo en una clínica dental.', ['', 'ver', 'trabajo'], ['', 'limpiar'], ['trabajo en una clínica', 'escribir', A, 1500]),
    t('Tarea, con un verbo claro: escribe un aviso para la sala de espera, para pacientes mayores.', ['', 'escribir', B, 2800]),
    t('Material, lo que solo sabes tú: desde el uno de febrero abrimos los sábados por la mañana, de nueve a dos.', ['', 'escribir', C, 3000]),
    t('Y formato: cuatro líneas, de usted, letra grande y sin palabras en inglés.', ['', 'escribir', D, 3000]),
    t('Ahora sí. Un aviso que casi se puede colgar: con la fecha, el día y el horario.', ['', 'contestar', 'm2-completa', 'si'], ['con la fecha', 'senalar', 'Desde el 1 de febrero, abrimos también los sábados por la mañana.']),
    t('Casi. Mira el final de la última línea: «estaremos encantados de atenderle». Tú no lo has pedido. Y debajo añade un consejo para imprimirlo, que tampoco.', ['', 'senalar', 'Estaremos encantados de atenderle.']),
    t('Se arregla en el mismo chat, sin empezar de cero. Lo vemos en el siguiente vídeo.', fin),
  ] },
  corregir: { nota, portada: ['Corregir sin empezar de cero', 'Módulo 2 · Vídeo 2 de 2'], despedida: ['Un tema, un chat', 'Ahora te toca: la lectura y la práctica.'], tramos: [
    t('La primera respuesta casi nunca es la definitiva. Lo normal es corregirla, y se hace en el mismo chat, sin volver a escribirlo todo.', inicio),
    t('Este es el aviso de la clínica. Está bien, pero sobran dos cosas: una frase que nadie ha pedido y el consejo de impresión.', ['', 'ver', 'trabajo'], ['', 'escribir', A + B + C + D, 1200], ['', 'contestar', 'm2-completa', 'si'], ['una frase', 'senalar', 'Estaremos encantados de atenderle.']),
    t('Se pide como se lo pedirías a un compañero: quita «estaremos encantados de atenderle» y el consejo de impresión.', ['', 'escribir', 'Quita «Estaremos encantados de atenderle» y el consejo de impresión. ', 3200, true]),
    t('Solo las cuatro líneas, sin títulos tan grandes.', ['', 'escribir', 'Solo las cuatro líneas, sin títulos tan grandes.', 2200]),
    t('Esta es la segunda versión, real. Las cuatro líneas, sin la frase de más y sin el consejo.', ['', 'contestar', 'm2-correccion', 'si'], ['sin la frase', 'senalar', 'Pida su cita en recepción.']),
    t('Fíjate en que no hemos repetido nada de la clínica ni del horario. Dentro de un chat, Claude tiene en cuenta todo lo anterior.'),
    t('Hay otra forma de corregir, muy útil en Claude: editar tu propia petición. Pasa el ratón por encima de lo que escribiste y pulsa el lápiz.', ['', 'pantalla', 'm2-editar.png', 'Editar tu mensaje', 'Captura real · chat de incógnito'], ['pulsa el lápiz', 'foco', 72, 29.4, 2.6, 4.2]),
    t('Cambias la petición y Claude contesta de nuevo, como si la primera no hubiera existido. Es lo mejor cuando a tu petición le faltaba un dato.', ['', 'foco', 35.5, 14.8, 40.4, 16]),
    t('Y si a la cuarta corrección sigue sin salir, el problema suele estar en la petición. Vuelve a ella y añade lo que faltaba.', ['', 'lista', 'Tres formas de corregir', [['Pedir el cambio en el mismo chat.', '«Más corto», «quita el segundo párrafo».'], ['Editar tu petición con el lápiz.', 'Cuando le faltaba un dato.'], ['Reintentar.', 'Otra respuesta con la misma petición.']]], ['', 'paso', 0], ['', 'paso', 1], ['', 'paso', 2], ['Vuelve a ella', 'pie', 'Si a la cuarta no sale, revisa la petición.']),
    t('Ahora, el límite. Lo que hace útil el chat para corregir lo convierte en un estorbo cuando cambias de tema: te puede mezclar el cliente de antes con el de ahora.', ['', 'paso', -1]),
    t('Por eso, un tema, un chat. Para otro asunto, pulsa «Nuevo».', ['', 'pie', 'Un tema, un chat.']),
    t('Y cuando una petición te salga bien, guárdala con huecos para lo que cambia. La próxima vez solo rellenas.', ['', 'docu', 'Plantilla guardada', 'Trabajo en una clínica dental. Escribe un aviso para la sala de espera, para pacientes mayores: [qué cambia], [desde cuándo]. Cuatro líneas, de usted, letra grande y sin palabras en inglés.', 'Para copiar y rellenar'], ['con huecos', 'marca', '[qué cambia]'], ['con huecos', 'marca', '[desde cuándo]']),
    t('Ahora te toca: en la práctica montas tu propia petición, por partes.', fin),
  ] },
};
