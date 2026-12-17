/** Curso «ChatGPT que trabaja por ti», módulo 4. Capturas reales de chatgpt.com con una cuenta Plus (17-12-2026).
 *  Se oculta el nombre de la cuenta y el correo conectado. */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Capturas reales de ChatGPT · sin datos de nadie';
const PANT = (f, titulo) => ['', 'pantalla', f, titulo, 'Captura real · cuenta Plus'];
export default {
  conectar: { nota, portada: ['Conectar una aplicación', 'Módulo 4 · Vídeo 1 de 2'], despedida: ['Ve lo mismo que tú', 'Siguiente vídeo: los permisos.'], tramos: [
    t('Hasta ahora, para que ChatGPT leyera un documento, había que adjuntarlo. Si conectas una aplicación, como Google Drive, Outlook o SharePoint, lo busca él.', inicio),
    t('Las aplicaciones están en Complementos, en la barra lateral. Aquí, Google Drive, Gmail, Outlook y muchas más.', PANT('m4-complementos.png', 'Complementos'), ['', 'foco', 0.5, 19, 17.5, 4.4], ['Aquí', 'foco', 31.5, 22.5, 55, 22]),
    t('Las que no tienes llevan un más: se instalan ahí, y después conectas tu cuenta. Al abrir una, ves qué hace y qué incluye.', PANT('m4-drive.png', 'Google Drive, en Complementos'), ['', 'foco', 33.5, 33, 51, 45]),
    t('Entonces se abre la pantalla de Google o de Microsoft, que te dice qué permisos va a tener ChatGPT. Léela antes de aceptar.', ['', 'sinfoco']),
    t('Una vez conectada, en Ajustes, Complementos, ves con qué cuenta está conectada, y qué partes de la aplicación puede usar.', PANT('m4-ajustes-drive.png', 'Ajustes de Google Drive'), ['', 'foco', 31.5, 16.5, 55, 16], ['y qué partes', 'foco', 31.5, 36, 55, 41]),
    t('Lo importante: ve lo mismo que tú. Si en Drive puedes abrir la carpeta de nóminas, ChatGPT también.', ['', 'sinfoco'], ['', 'lista', 'Antes de conectar', [['Mira a qué tienes acceso tú.', 'Suele ser más de lo que crees.'], ['Trabaja con una carpeta concreta.', 'Y pídele que busque solo ahí.'], ['Desconecta lo que no uses.', 'Desde esta misma pantalla.']]], ['Si en Drive', 'paso', 0]),
    t('Por eso, antes de conectar, mira a qué tienes acceso. Si puedes, trabaja con una carpeta concreta, y pídele que busque solo ahí.', ['', 'paso', 0], ['Si puedes', 'paso', 1]),
    t('Y desconecta lo que dejes de usar. Si cambias de puesto, revisa que no quede nada conectado a tu nombre.', ['', 'paso', 2]),
    t('En el siguiente vídeo, el ajuste que más importa: cuánto puede hacer sin preguntarte.', fin),
  ] },
  permisos: { nota, portada: ['Los permisos', 'Módulo 4 · Vídeo 2 de 2'], despedida: ['Solo lectura, y que cite el documento', 'Ahora te toca: la lectura y la práctica.'], tramos: [
    t('Una aplicación conectada no solo lee. Algunas también pueden crear, cambiar o enviar cosas. Cuánto puede hacer sin preguntarte lo decides tú.', inicio),
    t('Está en Ajustes, Complementos: Permiso predeterminado.', PANT('m4-permisos.png', 'Ajustes → Complementos'), ['', 'foco', 31.5, 24, 55, 7.5]),
    t('Hay tres opciones. Preguntar siempre: pregunta antes de leer o de hacer cambios.', ['', 'foco', 48, 31, 51.5, 5.4]),
    t('Solo lectura: lee sin preguntar, pero pregunta antes de hacer cambios.', ['', 'foco', 48, 36.8, 51.5, 5.4]),
    t('Y bajo riesgo, que es la que viene marcada: hace sin preguntar lo que considera de poco riesgo.', ['', 'foco', 48, 42.5, 51.5, 5.8]),
    t('Nuestra recomendación para empezar: solo lectura. Busca y lee sin molestarte, y cualquier cambio pasa por ti. Fíjate en que no es la que viene de serie: hay que cambiarla.', ['', 'foco', 48, 36.8, 51.5, 5.4]),
    t('Debajo, cada aplicación tiene el suyo, y se puede cambiar una por una.', ['', 'foco', 31.5, 40, 55, 38.5]),
    t('Con Drive conectado, ya no hace falta adjuntar. Pero pídele siempre que cite el documento del que saca cada dato. Así lo compruebas con un clic.', ['', 'sinfoco'], ['', 'docu', 'Una buena pregunta a Drive', 'Busca en la carpeta «Ofertas 2026» la última oferta de mantenimiento de calderas y dime el precio por visita y qué incluye. Cita el documento del que sacas cada dato.', 'Ejemplo inventado'], ['Pero pídele', 'marca', 'Cita el documento del que sacas cada dato.']),
    t('Y una advertencia de OpenAI: un documento puede llevar texto escondido con instrucciones para el asistente. Sus protecciones reducen ese riesgo, pero no lo eliminan. Otra razón para el permiso de solo lectura.', ['', 'pie', 'Solo lectura: cualquier cambio pasa por ti.']),
    t('Ahora te toca: en la práctica eliges los permisos y escribes una pregunta para tus documentos.', fin),
  ] },
};
