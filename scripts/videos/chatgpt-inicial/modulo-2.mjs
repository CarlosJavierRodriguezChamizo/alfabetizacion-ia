/** Curso «Usar ChatGPT en tu trabajo», módulo 2. Respuestas reales de ChatGPT gratuito, sin sesión (17-12-2026). */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Ejemplo inventado · Respuestas reales de ChatGPT, sin retocar';
const A = 'Trabajo en un taller de coches. ', B = 'Escribe un correo a un cliente que no sabe de mecánica: ', C = 'su coche estará el jueves y no el martes, porque la pieza llega tarde. ', D = 'Cinco líneas, de usted, con una disculpa y sin prometer descuentos.';
export default {
  peticion: { nota, portada: ['La misma petición, dos veces', 'Módulo 2 · Vídeo 1 de 2'], despedida: ['Contexto, tarea, material y formato', 'Siguiente vídeo: corregir sin empezar de cero.'], tramos: [
    t('ChatGPT no sabe nada de tu empresa ni de tu cliente. Solo sabe lo que le escribes. Vamos a verlo con un taller de coches que tiene que avisar de un retraso.', inicio),
    t('Primero, como lo escribiría casi cualquiera: «Escribe un correo para un cliente».', ['', 'ver', 'trabajo'], ['', 'escribir', 'Escribe un correo para un cliente.', 1800]),
    t('Esta es la respuesta real, sin retocar. No escribe el correo: pregunta de qué va, y propone una lista de motivos.', ['', 'contestar', 'm2-corta', 'no'], ['pregunta de qué va', 'senalar', '¿Cuál es el motivo del correo']),
    t('No es un fallo suyo. Le falta todo: quién eres, para quién es y qué ha pasado.'),
    t('Vamos a pedirlo otra vez, con cuatro partes. Contexto, quién eres: trabajo en un taller de coches.', ['', 'limpiar'], ['trabajo en un taller', 'escribir', A, 1500]),
    t('Tarea, con un verbo claro: escribe un correo, a un cliente que no sabe de mecánica.', ['', 'escribir', B, 2600]),
    t('Material, lo que solo sabes tú: el coche estará el jueves y no el martes, porque la pieza llega tarde. Sin el nombre del cliente ni la matrícula: no hacen falta.', ['', 'escribir', C, 3400]),
    t('Y formato: cinco líneas, de usted, con una disculpa y sin prometer descuentos.', ['', 'escribir', D, 3000]),
    t('Ahora sí. Un correo que casi se puede enviar: con la fecha, el motivo y la disculpa.', ['', 'contestar', 'm2-completa', 'si'], ['con la fecha', 'senalar', 'estará listo el jueves en lugar del martes']),
    t('Casi. Fíjate en esta frase: «estamos trabajando para tener su coche preparado lo antes posible». Tú no le has dicho eso. Lo ha puesto porque suena bien.', ['', 'senalar', 'Estamos trabajando para tener su coche preparado lo antes posible']),
    t('Se arregla en el mismo chat, sin empezar de cero. Lo vemos en el siguiente vídeo.', fin),
  ] },
  corregir: { nota, portada: ['Corregir sin empezar de cero', 'Módulo 2 · Vídeo 2 de 2'], despedida: ['Un tema, un chat', 'Ahora te toca: la lectura y la práctica.'], tramos: [
    t('La primera respuesta casi nunca es la definitiva. Lo normal es corregirla, y se hace en el mismo chat, sin volver a escribirlo todo.', inicio),
    t('Este es el correo del taller. Está bien, pero queremos dos cambios: que suene más cercano, y quitar una frase que nadie ha pedido.', ['', 'ver', 'trabajo'], ['', 'escribir', A + B + C + D, 1200], ['', 'contestar', 'm2-completa', 'si'], ['y quitar', 'senalar', 'Estamos trabajando para tener su coche preparado lo antes posible']),
    t('Se pide como se lo pedirías a un compañero: más cercano, y en tres líneas.', ['', 'escribir', 'Más cercano y en tres líneas. ', 2000, true]),
    t('Y quita lo de «estamos trabajando para tenerlo lo antes posible», porque el jueves es seguro.', ['', 'escribir', 'Quita «estamos trabajando para tenerlo lo antes posible»: el jueves es seguro.', 3600]),
    t('Esta es la segunda versión, real. Más corta, sin esa promesa, y empieza con un hola.', ['', 'contestar', 'm2-correccion', 'si'], ['y empieza', 'senalar', 'Hola, le informamos']),
    t('Fíjate en que no hemos repetido nada del coche ni de la pieza. Dentro de un chat, ChatGPT tiene en cuenta todo lo anterior.'),
    t('Dos o tres correcciones suelen bastar. Por ejemplo: más corto. Quita el segundo párrafo. Más cercano. O: has puesto una fecha que no te he dado.', ['', 'lista', 'Correcciones que funcionan', [['«Más corto, en tres líneas.»'], ['«Quita el segundo párrafo.»'], ['«Más cercano, como si conocieras al cliente.»'], ['«Has puesto una fecha que no te he dado. Quítala.»']]], ['más corto', 'paso', 0], ['Quita el segundo', 'paso', 1], ['Más cercano', 'paso', 2], ['has puesto una fecha', 'paso', 3]),
    t('Si a la cuarta sigue sin salir, el problema suele estar en la petición. Vuelve a ella y añade lo que faltaba.', ['', 'paso', -1], ['Vuelve', 'pie', 'Si a la cuarta no sale, revisa la petición.']),
    t('Ahora, el límite. Lo que hace útil el chat para corregir lo convierte en un estorbo cuando cambias de tema: te puede mezclar el cliente de antes con el de ahora.'),
    t('Por eso, un tema, un chat. Para otro cliente, pulsa «Nuevo chat».', ['', 'pie', 'Un tema, un chat.']),
    t('Y cuando una petición te salga bien, guárdala con huecos para lo que cambia. La próxima vez solo rellenas.', ['', 'docu', 'Plantilla guardada', 'Trabajo en un taller de coches. Escribe un correo a un cliente que no sabe de mecánica: [qué pasa], porque [motivo]. Cinco líneas, de usted, con una disculpa y sin prometer descuentos.', 'Para copiar y rellenar'], ['con huecos', 'marca', '[qué pasa]'], ['con huecos', 'marca', '[motivo]']),
    t('Ahora te toca: en la práctica montas tu propia petición, por partes.', fin),
  ] },
};
