/** Curso «Copilot con los datos de tu empresa», módulo 6. Hojas explicativas: las indicaciones programadas necesitan
 *  la licencia de pago y la cuenta del curso no la tiene, así que no hay capturas. Ejemplo inventado. */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Ejemplo inventado';
export default {
  programar: { nota, portada: ['Que Copilot trabaje solo', 'Módulo 6 · Vídeo 1 de 2'], despedida: ['Que te avise, no que envíe', 'Siguiente vídeo: la lista de agentes.'], tramos: [
    t('Hasta ahora, Copilot trabajaba cuando le preguntabas. El último paso es que trabaje solo: cada lunes, o cuando llega un correo.', inicio),
    t('Con la licencia de pago, junto a una petición que ya te ha funcionado, puedes programarla: cada día o cada semana, a una hora. El resultado te llega como un chat nuevo.', ['', 'lista', 'Indicaciones programadas', [['Eliges', 'una petición que ya funciona'], ['Programas', 'cada cuánto y a qué hora'], ['Te llega', 'como un chat nuevo en Copilot']], 'Solo con Microsoft 365 Copilot'], ['', 'paso', 0], ['puedes programarla', 'paso', 1], ['El resultado', 'paso', 2]),
    t('Cuanto más concreta, mejor. No así: cada día, revisa todo mi correo y dime lo importante.', ['', 'docu', 'La petición programada', 'Cada día, revisa todo mi correo y dime lo importante.', 'Ejemplo inventado', 'no']),
    t('Sí así: cada día laborable a las ocho y media, revisa los correos de ayer de clientes con la palabra incidencia o reclamación, y dame una línea por correo.', ['', 'docu', 'La petición programada', 'Cada día laborable a las 8:30, revisa los correos de ayer de clientes con la palabra «incidencia» o «reclamación» y dame una lista de una línea por correo. No contestes ninguno.', 'Ejemplo inventado', 'si'], ['revisa los correos', 'marca', 'los correos de ayer de clientes']),
    t('Y la última frase: no contestes ninguno. Que te avise, y decides tú.', ['', 'marca', 'No contestes ninguno.']),
    t('Con Copilot Studio se puede ir más lejos: agentes que se ponen en marcha solos cuando llega un correo o se sube un archivo. Para esos, tres reglas.', ['', 'lista', 'Agentes que actúan solos', [['Que prepare,', 'no que envíe'], ['Que deje rastro', 'de todo lo que hace'], ['Que tenga', 'un botón de parar']]]),
    t('Una: que prepare, no que envíe. Lo que sale hacia un cliente o un proveedor lo revisa una persona.', ['', 'paso', 0]),
    t('Dos: que deje rastro. Todo lo que hace queda apuntado para poder revisarlo.', ['', 'paso', 1]),
    t('Tres: que tenga un botón de parar. Quien lo administra sabe desactivarlo en un minuto.', ['', 'paso', 2]),
    t('Prepara, deja rastro y se puede parar.', fin),
  ] },
  lista: { nota, portada: ['La lista de agentes', 'Módulo 6 · Vídeo 2 de 2'], despedida: ['Qué hace la IA y quién responde', 'Ahora te toca: la lectura y la práctica.'], tramos: [
    t('En pocos meses, una empresa pasa de cero a diez agentes. Para no perder el control, basta una hoja compartida con una fila por cada uno.', inicio),
    t('Para cada agente, se apunta el nombre y qué hace.', ['', 'tabla', 'Una fila por agente', ['Qué apuntar', 'Ejemplo'], [['Nombre', 'Dudas del manual de prevención'], ['Qué hace', 'Contesta dudas con el manual'], ['Quién lo usa', 'Personal del taller, 12 personas'], ['Datos que toca', 'Solo el manual. Sin datos personales'], ['Responsable', 'La persona responsable de prevención'], ['Última revisión', 'Diciembre de 2026']], 'Ejemplo inventado', 34], ['', 'fila', 0], ['y qué hace', 'fila', 1]),
    t('Quién lo usa, y qué datos toca. En este, solo el manual, sin datos personales.', ['', 'fila', 2], ['y qué datos toca', 'fila', 3]),
    t('Quién responde de él. Y cuándo se revisó por última vez.', ['', 'fila', 4], ['Y cuándo', 'fila', 5]),
    t('Quien administra Microsoft 365 ya ve qué agentes hay. La lista no lo sustituye: sirve para que la dirección sepa, en una página, qué hace la IA y quién responde.', ['', 'todas']),
    t('Revisadla cada tres meses. Un agente que nadie usa, se apaga. Uno que usa mucha gente, se vuelve a probar con las cuatro preguntas del módulo cuatro.', ['', 'lista', 'Cada tres meses', [['Nadie lo usa:', 'se apaga'], ['Lo usa mucha gente:', 'se vuelve a probar con las cuatro preguntas']]], ['Un agente que nadie', 'paso', 0], ['Uno que usa mucha', 'paso', 1]),
    t('Con esto acaba el curso. Permisos revisados, archivos concretos, agentes probados, y una lista con su responsable.', ['', 'lista', 'Lo que te llevas', [['Permisos', 'revisados antes de empezar'], ['Archivos', 'concretos, con sus referencias'], ['Agentes', 'probados con cuatro preguntas'], ['Una lista', 'con cada agente y su responsable']]], ['Permisos', 'paso', 0], ['archivos concretos', 'paso', 1], ['agentes probados', 'paso', 2], ['y una lista', 'paso', 3]),
    t('Una página con lo que hace la IA en la empresa, y quién responde de cada cosa.', fin),
  ] },
};
