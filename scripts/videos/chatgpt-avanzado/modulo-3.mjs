/** Curso «ChatGPT que trabaja por ti», módulo 3. Investigación avanzada real con una cuenta Plus (17-12-2026).
 *  Se oculta el nombre de la cuenta. */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Ejemplo inventado · Capturas reales de ChatGPT, sin retocar';
const PANT = (f, titulo) => ['', 'pantalla', f, titulo, 'Captura real · cuenta Plus'];
const PREGUNTA = 'Somos una asesoría de 8 personas en España. Necesito comparar programas de facturación en la nube que cumplan Verifactu, para decidir cuál probar en enero. Busca como máximo seis, con precio por usuario, si se integran con nuestro banco y opiniones de asesorías pequeñas. Solo fuentes de 2026. Entrégalo en una tabla y, debajo, los puntos débiles de cada uno.';
export default {
  acotar: { nota, portada: ['Encargar una investigación', 'Módulo 3 · Vídeo 1 de 2'], despedida: ['Quién, para qué, cuántas, qué criterios, qué fechas y qué formato', 'Siguiente vídeo: el plan, la pregunta y el informe.'], tramos: [
    t('La investigación avanzada hace decenas de búsquedas y te entrega un informe con fuentes. Tarda minutos y gasta bastante más de tu límite que un chat normal. Por eso conviene encargarla bien.', inicio),
    t('Sirve para preparar una decisión que necesita leer mucho. Para una pregunta rápida, basta una búsqueda normal.'),
    t('Lo que casi todo el mundo escribe: investiga programas de facturación. Lo que no acotes, lo decide él, y te devuelve un informe largo que no te sirve.', ['', 'ver', 'trabajo'], ['', 'escribir', 'Investiga programas de facturación.', 1800]),
    t('Una asesoría de ocho personas la encargó así. Quiénes son y dónde. Para qué decisión: cuál probar en enero.', ['', 'docu', 'La petición acotada', PREGUNTA, 'Ejemplo inventado'], ['', 'marca', 'Somos una asesoría de 8 personas en España.'], ['Para qué', 'marca', 'para decidir cuál probar en enero.']),
    t('Cuántas opciones, como máximo seis. Qué criterios: precio por usuario, si se integran con el banco, y opiniones de asesorías pequeñas.', ['', 'marca', 'Busca como máximo seis'], ['Qué criterios', 'marca', 'con precio por usuario, si se integran con nuestro banco y opiniones de asesorías pequeñas.']),
    t('Qué fechas: solo fuentes de 2026. Y el formato: una tabla, y debajo los puntos débiles.', ['', 'marca', 'Solo fuentes de 2026.'], ['Y el formato', 'marca', 'Entrégalo en una tabla y, debajo, los puntos débiles de cada uno.']),
    t('Para lanzarla, pulsa el más de la caja de texto y elige Investigación avanzada.', PANT('m3-menu.png', 'El + de la caja de texto'), ['', 'foco', 32.5, 74.6, 53.5, 4.6]),
    t('Aparece la etiqueta delante. Se escribe la petición y se envía.', PANT('m3-encargo.png', 'Investigación avanzada'), ['', 'foco', 32.5, 39.5, 53.5, 22]),
    t('En el siguiente vídeo, lo que pasa después.', fin),
  ] },
  revisar: { nota, portada: ['El plan, la pregunta y el informe', 'Módulo 3 · Vídeo 2 de 2'], despedida: ['Comprueba las cifras clave en la fuente', 'Ahora te toca: la lectura y la práctica.'], tramos: [
    t('Antes de buscar, la investigación prepara un plan. Y a veces pregunta. Es el momento más barato para corregir.', inicio),
    t('Aquí preguntó esto: ¿con qué banco o bancos trabajáis? La petición decía «nuestro banco», y no dijimos cuál.', PANT('m3-pregunta.png', 'Una pregunta antes de empezar'), ['', 'foco', 31.5, 50.5, 55, 7.5]),
    t('Contestamos en el mismo chat: con los bancos más habituales en España. Y siguió trabajando, con el plan actualizado.', PANT('m3-en-marcha.png', 'La respuesta, y sigue'), ['', 'foco', 48, 9, 38, 8.5], ['Y siguió', 'foco', 31.5, 30.5, 55, 7.5]),
    t('Mientras trabaja, puedes hacer otra cosa. Al terminar, el informe aparece en el chat, con veintiuna citas y ciento dieciséis búsquedas.', PANT('m3-informe.png', 'El informe terminado'), ['', 'foco', 31.5, 32.5, 32, 4]),
    t('Lee primero cómo ha elegido. Aquí avisa de dos cosas: que no hace pasar por precio por usuario una tarifa por empresa. Y que, cuando no encuentra una opinión de 2026, lo indica.', ['', 'foco', 34.5, 56, 49, 22]),
    t('Un informe largo y ordenado convence más. No acierta más. Antes de usarlo, cuatro comprobaciones.', ['', 'sinfoco'], ['', 'lista', 'Antes de usar el informe', [['Abre las fuentes de las cifras clave.', 'Al menos tres, en la web original.'], ['Mira de cuándo son.', 'Un precio de 2024 sigue siendo de 2024.'], ['Busca lo que falta.', 'Si conoces una opción buena, pregunta por qué no sale.'], ['Decide una persona.', 'El informe prepara la decisión.']]]),
    t('Abre las fuentes de las cifras clave: precios, plazos, requisitos. Al menos tres.', ['', 'paso', 0]),
    t('Mira de cuándo son. Y busca lo que falta: si conoces una opción buena que no sale, pregúntale por qué.', ['', 'paso', 1], ['Y busca', 'paso', 2]),
    t('El informe prepara la decisión, pero no la toma. Y si sale de la empresa, se dice que está hecho con ayuda de IA.', ['', 'paso', 3], ['Y si sale', 'pie', 'El informe prepara la decisión. Decide una persona.']),
    t('Ahora te toca: en la práctica acotas tu propia investigación.', fin),
  ] },
};
