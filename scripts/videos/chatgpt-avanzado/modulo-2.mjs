/** Curso «ChatGPT que trabaja por ti», módulo 2. Capturas y respuestas reales de chatgpt.com con una cuenta Plus (17-12-2026),
 *  con notas de visita inventadas. Solo se oculta el nombre de la cuenta. */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Notas inventadas · Respuestas reales de ChatGPT, sin retocar';
const NOTAS = 'visita a una ferretería. Quieren 2 impresoras láser y una multifunción para la oficina de atrás. Preguntan si hay renting. Les dije que les mando la oferta esta semana. Mirar tóner compatible. Volver a llamar.';
const PANT = (f, titulo) => ['', 'pantalla', f, titulo, 'Captura real · cuenta Plus'];
export default {
  crear: { nota, portada: ['Crear una skill', 'Módulo 2 · Vídeo 1 de 2'], despedida: ['Para qué, pasos, formato, ejemplo y límites', 'Siguiente vídeo: probarla de verdad.'], tramos: [
    t('Hay tareas que haces cada semana igual. Por ejemplo, pasar a limpio las notas de una visita comercial. Cada vez escribes la misma petición larga. Una skill la guarda dentro de ChatGPT.', inicio),
    t('Merece una skill si se repite, se hace siempre igual y la hacen varias personas. Una reclamación complicada, no: cada caso es distinto.', ['', 'lista', '¿Merece una skill?', [['Se repite.', 'Cada semana o cada mes.'], ['Se hace siempre igual.', 'Mismos pasos, formato y tono.'], ['La hacen varias personas.', 'O deberían hacerla igual.']]], ['', 'paso', 0], ['se hace siempre', 'paso', 1], ['y la hacen', 'paso', 2]),
    t('Se crean en Complementos, en la barra lateral. Pestaña Habilidades.', PANT('m2-habilidades.png', 'Complementos → Habilidades'), ['', 'foco', 0.5, 19, 17.5, 4.4], ['Pestaña', 'foco', 41.5, 9.2, 8.5, 4]),
    t('Pulsa Añadir. Hay tres caminos: crear con chat, crear con el editor, o subir un archivo desde tu ordenador.', PANT('m2-anadir.png', 'Añadir una skill'), ['', 'foco', 79, 2.6, 7.5, 5], ['Hay tres', 'foco', 69, 8.4, 17, 13]),
    t('Con chat, ChatGPT te hace preguntas y la escribe por ti. Nosotros usamos el editor, porque ya teníamos una petición que funcionaba.', ['', 'foco', 69, 13, 17, 4.4]),
    t('Esta es la skill, entera. Tiene cinco partes. Para qué sirve, en una frase. Los pasos, en orden.', PANT('m2-editor.png', 'Crear con el editor'), ['', 'foco', 24, 28, 68, 4], ['Los pasos', 'foco', 24, 32.5, 68, 4]),
    t('El formato: tres apartados y como mucho media página. Un ejemplo de cómo tiene que quedar.', ['', 'foco', 24, 37, 68, 4], ['Un ejemplo', 'foco', 24, 41.5, 68, 10]),
    t('Y lo que no debe hacer: no inventes cifras, nombres ni fechas. Si falta un dato, escribe «falta».', ['', 'foco', 24, 52, 68, 4.4]),
    t('Al crearla, aparece en «Creadas por mí». Si la empresa usa Business, desde los tres puntos se puede compartir con el equipo. Pero antes, hay que probarla.', ['', 'sinfoco'], PANT('m2-instalada.png', 'La skill, creada'), ['', 'foco', 31.5, 31, 26, 12.5]),
    t('Y eso, en el siguiente vídeo, da una sorpresa.', fin),
  ] },
  probar: { nota, portada: ['Probar una skill', 'Módulo 2 · Vídeo 2 de 2'], despedida: ['Llámala con @ y mira si tiene su forma', 'Ahora te toca: la lectura y la práctica.'], tramos: [
    t('La skill ya existe. Vamos a usarla con unas notas inventadas de una visita a una ferretería.', inicio),
    t('Primero, como lo haría casi cualquiera: en un chat normal, pidiendo que use la skill por su nombre.', ['', 'ver', 'trabajo'], ['', 'escribir', 'Usa la skill resumen-de-visita con estas notas: ' + NOTAS, 5000]),
    t('Respuesta real. Bien escrita, pero no tiene los tres apartados de la skill. Y se inventa una fecha: antes del viernes 18 de diciembre.', ['', 'contestar', 'm2-sin-skill', 'no'], ['Y se inventa', 'senalar', 'antes del viernes 18 de diciembre']),
    t('La pista está al final. Dice que no ha encontrado la skill, y que ha usado una estructura suya.', ['', 'senalar', 'No he encontrado la skill']),
    t('Segundo intento. Escribimos arroba y elegimos la skill de la lista.', ['', 'sinfoco'], ['', 'pantalla', 'm2-arroba.png', 'Elegir la skill con @', 'Captura real · cuenta Plus'], ['', 'foco', 32.5, 53.5, 53, 5.5]),
    t('Tampoco. Otro formato, y un «próximo contacto» el lunes 21 de diciembre que nadie le ha dado. Y la misma nota: no ha podido acceder a la skill.', ['', 'ver', 'trabajo'], ['', 'limpiar'], ['', 'escribir', '@resumen de visita ' + NOTAS, 1500], ['', 'contestar', 'm2-con-arroba', 'no'], ['y un', 'senalar', 'Lunes 21 de diciembre de 2026'], ['Y la misma nota', 'senalar', 'No he podido acceder a la skill personalizada']),
    t('Tercer intento, en el modo Work, que vemos en el módulo cinco. La misma arroba, las mismas notas.', ['', 'limpiar'], ['', 'escribir', '@resumen de visita ' + NOTAS, 1500]),
    t('Ahora sí. Los tres apartados de la skill, frases cortas, y donde falta una fecha, escribe «falta fecha». No se inventa nada.', ['', 'contestar', 'm2-en-work', 'si'], ['y donde falta', 'senalar', 'Confirmar disponibilidad de renting [falta fecha].']),
    t('Así estaba en diciembre de 2026, con una cuenta Plus. Puede cambiar. La lección no: comprueba que el resultado tiene la forma de la skill. Si no la tiene, no se ha aplicado.', ['', 'lista', 'Antes de fiarte de una skill', [['Llámala con @.'], ['Mira si el resultado tiene su forma.', 'Sus apartados, su longitud.'], ['Lee la nota del final.', 'Ahí avisa si no la ha usado.'], ['Prueba con tres casos reales.', 'Antes de compartirla.']]], ['', 'paso', 0], ['comprueba', 'paso', 1]),
    t('Lee la nota del final, y pruébala con tres casos antes de compartirla. Si falla, se corrige la skill, no cada respuesta.', ['', 'paso', 2], ['y pruébala', 'paso', 3]),
    t('Ahora te toca: en la práctica escribes tu propia skill, parte por parte.', fin),
  ] },
};
