/** Curso «Copilot con los datos de tu empresa», módulo 1. Hojas explicativas: sin capturas, para no enseñar
 *  archivos ni personas reales de la cuenta. Ejemplo inventado. */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Ejemplo inventado';
export default {
  regla: { nota, portada: ['Copilot ve lo que tú ves', 'Módulo 1 · Vídeo 1 de 2'], despedida: ['No crea fugas: enseña las que había', 'Siguiente vídeo: revisar tus enlaces.'], tramos: [
    t('Antes de usar Copilot con los archivos de la empresa, hay que entender una regla. Copilot ve lo que tú ves. Ni más, ni menos.', inicio),
    t('Copilot no tiene una llave maestra. Cuando le preguntas, solo busca en lo que tu usuario ya puede abrir.', ['', 'lista', 'La regla', [['Tu usuario puede abrirlo:', 'Copilot también.'], ['Tu usuario no puede abrirlo:', 'Copilot tampoco.']]], ['Copilot no tiene', 'paso', 0]),
    t('Si no tienes acceso a una carpeta, Copilot tampoco lo tiene.', ['', 'paso', 1]),
    t('Entonces, ¿dónde está el riesgo? En lo que ya estaba mal compartido. Una hoja de nóminas abierta a toda la empresa pasaba desapercibida, porque nadie la buscaba.', ['', 'docu', 'Una pregunta cualquiera', '¿Cuánto cobra cada persona del almacén?', 'Ejemplo inventado', 'no'], ['Una hoja de nóminas', 'marca', 'cada persona del almacén']),
    t('Ahora basta con preguntar. Si la hoja está mal compartida, Copilot la encuentra y la resume.', ['', 'pie', 'Copilot no crea fugas nuevas: deja a la vista las que ya había.']),
    t('Los datos se cuelan por cuatro sitios. Uno: los enlaces para cualquier persona con el vínculo.', ['', 'lista', 'Por dónde se cuelan los datos', [['Enlaces', '«Cualquier persona con el vínculo»'], ['Enlaces', '«Personas de tu organización»'], ['Sitios y equipos', 'de Teams públicos'], ['Carpetas heredadas', 'de proyectos antiguos']]], ['Uno:', 'paso', 0]),
    t('Dos: los enlaces para todas las personas de la organización. Para Copilot, quien recibió el enlace puede llegar al archivo.', ['', 'paso', 1]),
    t('Tres: los sitios de SharePoint y los equipos de Teams públicos. Sus archivos quedan abiertos a toda la empresa.', ['', 'paso', 2]),
    t('Y cuatro: las carpetas heredadas. Se compartió hace años la carpeta de un proyecto, y dentro se guardó después lo que no tocaba.', ['', 'paso', 3]),
    t('Por eso, revisar los permisos es el primer paso, no el último. En el siguiente vídeo, cómo revisar los tuyos.', fin),
  ] },
  revisar: { nota, portada: ['Revisar tus enlaces', 'Módulo 1 · Vídeo 2 de 2'], despedida: ['Personas concretas, no enlaces abiertos', 'Ahora te toca: la lectura y la práctica.'], tramos: [
    t('Revisar lo que tú compartes lleva cinco minutos. Son tres pasos.', inicio),
    t('Primero, en OneDrive, abre Compartido y luego Compartido por mí. Es la lista de todo lo que has compartido.', ['', 'lista', 'Revisar lo tuyo en cinco minutos', [['OneDrive', '→ Compartido → Compartido por mí'], ['En cada archivo delicado:', 'Compartir → Administrar acceso'], ['Si es para dos personas,', 'compártelo con esas dos']]], ['Primero', 'paso', 0]),
    t('Quita lo que ya no haga falta. Un enlace que nadie usa es un riesgo que no aporta nada.', ['', 'pie', 'Lo que ya no se usa, se deja de compartir.']),
    t('Segundo, en cada archivo delicado, pulsa Compartir y luego Administrar acceso. Ahí ves quién entra y con qué tipo de enlace.', ['', 'paso', 1]),
    t('Tercero: si un archivo es solo para dos personas, compártelo con esas dos personas. No con un enlace.', ['', 'paso', 2]),
    t('Un ejemplo. Compartir la hoja de vacaciones con un enlace para toda la empresa es cómodo. No tienes que pensar a quién.', ['', 'docu', 'La hoja de vacaciones', 'Enlace para todas las personas de la organización.', 'Ejemplo inventado', 'no']),
    t('Mejor así: solo con las tres personas del equipo que la rellenan.', ['', 'docu', 'La hoja de vacaciones', 'Compartida con las tres personas del equipo que la rellenan.', 'Ejemplo inventado', 'si']),
    t('Si tu empresa usa etiquetas de confidencialidad, Copilot las respeta. Lo que crea a partir de un documento confidencial hereda su etiqueta.', ['', 'lista', 'Las etiquetas de confidencialidad', [['General'], ['Confidencial'], ['Muy confidencial']], 'Las configura quien administra Microsoft 365'], ['', 'paso', 0], ['Copilot las respeta', 'paso', 1], ['hereda su etiqueta', 'paso', 2]),
    t('Y antes de dar Copilot a todo el equipo, pide tres cosas: un repaso de los sitios abiertos a toda la empresa, empezar por un grupo pequeño, y una persona a quien avisar.', ['', 'lista', 'Antes de dar Copilot a todo el equipo', [['Repasar', 'los sitios abiertos a toda la empresa'], ['Empezar', 'por un grupo pequeño'], ['Nombrar', 'a una persona a quien avisar']]], ['un repaso', 'paso', 0], ['empezar por un grupo', 'paso', 1], ['y una persona', 'paso', 2]),
    t('Si Copilot te enseña algo que no te corresponde, no lo uses y avisa.', fin),
  ] },
};
