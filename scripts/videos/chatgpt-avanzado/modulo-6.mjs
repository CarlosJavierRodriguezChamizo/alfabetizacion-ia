/** Curso «ChatGPT que trabaja por ti», módulo 6. Capturas reales de chatgpt.com con una cuenta Plus (17-12-2026).
 *  La tarea se rellenó pero no se creó. Se oculta el nombre de la cuenta. */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Ejemplo inventado · Capturas reales de ChatGPT';
const PANT = (f, titulo) => ['', 'pantalla', f, titulo, 'Captura real · cuenta Plus'];
const TAREA = 'Cada lunes a las 8:00, busca noticias de la última semana sobre ayudas públicas para pequeños comercios en Andalucía. Dame como máximo cinco, con una línea cada una, la fecha y el enlace a la fuente oficial. Si no hay nada nuevo, dilo en una frase.';
export default {
  programar: { nota, portada: ['Programar una tarea', 'Módulo 6 · Vídeo 1 de 2'], despedida: ['Periodo acotado, y qué hacer si no hay nada', 'Siguiente vídeo: montar un flujo de trabajo.'], tramos: [
    t('Todo lo del curso hasta aquí empieza cuando tú escribes. Una tarea programada empieza sola: a una hora fijada, ChatGPT hace lo que le dejaste dicho y te avisa.', inicio),
    t('Está en la barra lateral, en Más: Tareas programadas.', PANT('m6-mas.png', 'Más → Tareas programadas'), ['', 'foco', 0.5, 22.6, 17.5, 4.4], ['Tareas programadas', 'foco', 18.5, 30.6, 14.5, 4.6]),
    t('Pulsa Añadir.', PANT('m6-programadas.png', 'Tareas programadas'), ['', 'foco', 89.5, 6.4, 7.6, 4.4]),
    t('En Instrucciones va la petición completa. Por ejemplo: noticias de la última semana sobre ayudas para pequeños comercios en Andalucía. Como mucho cinco, con fecha y enlace a la fuente oficial.', PANT('m6-repetir.png', 'Programar una tarea'), ['', 'foco', 27.5, 18.5, 43.5, 8.5]),
    t('En Repetir eliges cuándo: cada día, entre semana, cada semana, cada mes o personalizado.', ['', 'foco', 57.5, 44.5, 12.5, 23.5]),
    t('Aquí, cada semana, los lunes, a las ocho. Y se pulsa Crear. Los avisos se activan en Ajustes, Notificaciones.', PANT('m6-tarea.png', 'Cada lunes a las 8:00'), ['', 'foco', 27.5, 38.8, 43.5, 15], ['Y se pulsa', 'foco', 67, 66.4, 6, 4.4]),
    t('Fíjate en dos detalles de la petición. Acota el periodo, la última semana, para que no repita lo de siempre.', ['', 'sinfoco'], ['', 'docu', 'La petición', TAREA, 'Ejemplo inventado'], ['Acota', 'marca', 'de la última semana']),
    t('Y dice qué hacer si no hay nada nuevo. Si no, rellena con lo que encuentre.', ['', 'marca', 'Si no hay nada nuevo, dilo en una frase.']),
    t('Hay un máximo de tareas activas: diez en Business, cinco en Plus y tres en la versión gratuita. Borra las que ya no lees.', ['', 'pie', 'Business 10 · Plus 5 · Gratis 3']),
    t('En el siguiente vídeo, juntamos todo el curso en un flujo de trabajo.', fin),
  ] },
  flujo: { nota, portada: ['Montar un flujo de trabajo', 'Módulo 6 · Vídeo 2 de 2'], despedida: ['Pasos, funciones y una persona responsable', 'Fin del curso. Ahora te toca: la lectura y la práctica.'], tramos: [
    t('Un flujo es una tarea de verdad de la empresa, partida en pasos, con cada paso en la función que mejor lo hace. Un ejemplo, para una tienda de material de oficina.', inicio),
    t('Paso uno, una tarea programada: cada viernes, busca las novedades de precios de los cinco proveedores principales.', ['', 'lista', 'Un flujo de cuatro pasos', [['Tarea programada, cada viernes.', 'Busca novedades de precios de cinco proveedores.'], ['Skill de la casa.', 'Las pasa al formato del informe semanal.'], ['Aplicación conectada, en lectura.', 'Compara con la tarifa actual.'], ['Persona responsable, el lunes.', 'Revisa y decide.']]], ['', 'paso', 0]),
    t('Paso dos, una skill: pasa esas novedades al formato del informe semanal.', ['', 'paso', 1]),
    t('Paso tres, una aplicación conectada, en solo lectura: compara con la tarifa actual de la carpeta de precios.', ['', 'paso', 2]),
    t('Y paso cuatro, una persona: el lunes revisa el informe y decide si se cambia algún precio.', ['', 'paso', 3]),
    t('Antes de montarlo, escríbelo en una hoja: qué pasos hay, qué hace ChatGPT en cada uno, y quién es la persona responsable. Si no sabes poner un nombre ahí, el flujo no está listo.', ['', 'paso', -1], ['Si no sabes', 'pie', 'Sin persona responsable, no hay flujo.']),
    t('Hay tareas que empiezan solas cuando pasa algo, como un correo con una palabra en el asunto. Son potentes y fáciles de olvidar: úsalas para preparar borradores, nunca para enviar.'),
    t('La regla del curso, en una línea: nada sale de la empresa ni cambia nada importante sin que una persona lo haya leído.', ['', 'lista', 'Dónde revisa una persona', [['Lo que va a un cliente o a la administración.', 'Siempre revisado.'], ['Lo que cambia datos, precios o documentos.', 'Siempre confirmado.'], ['Lo que solo te informa a ti.', 'Basta con leerlo con espíritu crítico.']]], ['', 'paso', 0], ['ni cambia', 'paso', 1]),
    t('Y cada trimestre, revisa tus tareas y flujos. Siguen funcionando aunque te olvides de ellos.', ['', 'paso', -1]),
    t('Con esto acaba el curso. ChatGPT ya puede trabajar por ti. Lo que decides, compruebas y firmas sigue siendo tuyo.', fin),
  ] },
};
