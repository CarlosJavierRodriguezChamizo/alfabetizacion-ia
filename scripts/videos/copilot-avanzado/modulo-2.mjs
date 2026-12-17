/** Curso «Copilot con los datos de tu empresa», módulo 2. Capturas reales de Microsoft 365 Copilot Chat, cuenta de
 *  trabajo sin licencia de pago (17-12-2026). Tarifas de una transportista inventada, en PDF, adjuntadas desde OneDrive.
 *  Barra lateral plegada: no se ve ni el nombre de la cuenta ni el historial. */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Ejemplo inventado · Capturas reales de Copilot, sin retocar';
export default {
  comparar: { nota, portada: ['Comparar dos tarifas', 'Módulo 2 · Vídeo 1 de 2'], despedida: ['Dile exactamente de qué archivos hablas', 'Siguiente vídeo: comprobar de dónde sale cada dato.'], tramos: [
    t('Una transportista nos manda la tarifa de 2026. Queremos saber qué ha cambiado respecto a la de 2025, sin leer las dos línea a línea.', inicio),
    t('En Copilot Chat, el que viene con la cuenta de trabajo, los archivos se le dan con el más de la caja de texto.', ['', 'pantalla', 'm2-adjuntar.png', 'Darle los archivos', 'Captura real · Copilot Chat'], ['los archivos se le dan', 'foco', 24.5, 50.5, 4.5, 6.5]),
    t('Adjuntar archivos en la nube trae lo que tienes en OneDrive o en SharePoint. Cargar imágenes y archivos los sube desde el ordenador.', ['', 'foco', 24, 67, 21, 5.5], ['Cargar imágenes', 'foco', 24, 62, 21, 5.5]),
    t('Copilot Chat solo lee lo que adjuntas. Con la licencia de pago, además, busca solo en tu correo y en todos tus archivos.', ['', 'sinfoco']),
    t('Adjuntamos las dos tarifas y escribimos la petición: con los dos archivos adjuntos, dime qué precios y condiciones han cambiado.', ['', 'pantalla', 'm2-peticion.png', 'La petición', 'Captura real · Copilot Chat'], ['Adjuntamos las dos', 'foco', 25, 39.5, 35, 5]),
    t('Pedimos una tabla con lo de 2025, lo de 2026 y la diferencia. Que indique el apartado de cada dato. Y si algo no está en los archivos, que lo diga.', ['', 'foco', 25, 43, 55, 12]),
    t('Esta es la respuesta real. Primero, la conclusión: suben cuatro precios, cambian varias condiciones y aparece un recargo nuevo.', ['', 'pantalla', 'm2-respuesta-inicio.png', 'La respuesta', 'Captura real · Copilot Chat'], ['Primero', 'foco', 21.5, 59, 61, 8.5]),
    t('Y la tabla de precios, servicio por servicio, con la diferencia en euros y en porcentaje.', ['', 'pantalla', 'm2-respuesta-precios.png', 'La tabla de precios', 'Captura real · Copilot Chat'], ['', 'foco', 22, 42, 61, 41.5]),
    t('El palé a la península pasa de noventa y dos a noventa y nueve euros. La entrega urgente sube un veinte por ciento.', ['', 'foco', 22, 55.5, 61, 6], ['La entrega urgente', 'foco', 22, 70.5, 61, 9]),
    t('Debajo, las condiciones: el pedido mínimo pasa de uno a dos bultos, y el descuento por retraso ya no empieza a las cuarenta y ocho horas, sino a las setenta y dos.', ['', 'pantalla', 'm2-respuesta-condiciones.png', 'Las condiciones', 'Captura real · Copilot Chat'], ['', 'foco', 22, 56, 62, 7.5], ['y el descuento', 'foco', 22, 69, 62, 5.5]),
    t('Dos archivos, una petición concreta y una tabla en un minuto. En el siguiente vídeo, comprobamos que los datos son buenos.', fin),
  ] },
  comprobar: { nota, portada: ['Comprobar de dónde sale cada dato', 'Módulo 2 · Vídeo 2 de 2'], despedida: ['Abre al menos una referencia', 'Ahora te toca: la lectura y la práctica.'], tramos: [
    t('Una tabla bien hecha parece fiable. Antes de usar un precio o un plazo, hay que comprobar de dónde sale.', inicio),
    t('Debajo de cada tabla, Copilot pone el apartado y una marca con el archivo. Pulsando la marca, se abre el documento.', ['', 'pantalla', 'm2-respuesta-condiciones.png', 'Las referencias', 'Captura real · Copilot Chat'], ['', 'foco', 22, 18.5, 52, 5]),
    t('Abre al menos una antes de usar un dato importante. Nosotros comprobamos las cifras con los dos documentos: coinciden todas.', ['', 'lista', 'Comprobar las fuentes', [['Abre', 'al menos una referencia'], ['Sin referencia:', 'es una suposición'], ['Si es un borrador,', 'dile cuál es el bueno']]], ['Abre al menos', 'paso', 0]),
    t('Si un dato no tiene referencia, trátalo como una suposición y pregúntale de dónde sale. Y si cita un borrador, dile cuál es el bueno: usa solo la versión firmada.', ['', 'paso', 1], ['Y si cita', 'paso', 2]),
    t('Fíjate también en lo que pedimos al final: si algo no está en los archivos, dilo. Copilot lo cumplió.', ['', 'pantalla', 'm2-respuesta-no-consta.png', 'Lo que no está en los archivos', 'Captura real · Copilot Chat'], ['Copilot lo cumplió', 'foco', 21, 44, 62, 36]),
    t('Cancelaciones, mercancía dañada, seguro. Nada de eso viene en las tarifas, y lo dice en vez de inventarlo.', ['', 'foco', 21, 54.5, 62, 13]),
    t('Nos pasó algo más. En el primer intento, los documentos estaban vacíos, porque no se habían guardado bien.', ['', 'docu', 'El primer intento', 'Resultado: los documentos no contienen texto, tablas ni tarifas que permitan comparar precios y condiciones.', 'Respuesta real de Copilot, sin retocar', 'si'], ['los documentos estaban vacíos', 'marca', 'no contienen texto']),
    t('Copilot no se inventó ninguna tarifa. Dijo que no había datos. Esa frase final de la petición es la que lo consigue.', ['', 'pie', '«Si algo no está en los archivos, dilo.»']),
    t('Un último detalle: añadió, sin que se lo pidiéramos, una recomendación de qué negociar. Puede servir, pero es su opinión, no un dato de los archivos.', ['', 'lista', 'Al leer la respuesta', [['Datos de los archivos:', 'con su apartado'], ['Opiniones de Copilot:', 'recomendaciones que no pediste']]], ['', 'paso', 0], ['Puede servir', 'paso', 1]),
    t('Pide referencias, abre al menos una y separa los datos de las opiniones.', fin),
  ] },
};
