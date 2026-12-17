/** Curso «Usar Claude en tu trabajo», módulo 5. Respuestas reales de Claude (Sonnet 5.5, chat de incógnito, 17-12-2026). */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Ejemplo inventado · Respuestas reales de Claude, sin retocar';
const SI = ['Sí', 1];
export default {
  formula: { nota, portada: ['Pedir una fórmula y probarla', 'Módulo 5 · Vídeo 1 de 2'], despedida: ['Tres casos, uno en el límite', 'Siguiente vídeo: analizar unos datos.'], tramos: [
    t('Mucha gente se pelea con Excel por no recordar cómo se escribe una fórmula. Claude la escribe en un momento y te la explica. Lo que no hace es probarla en tu hoja.', inicio),
    t('Una tienda en línea quiere calcular los gastos de envío. Primero, el programa y el idioma: uso Excel en español.', ['', 'ver', 'trabajo'], ['uso Excel', 'escribir', 'Uso Excel en español. ', 1300]),
    t('Dónde están los datos: en la columna be, el importe de cada pedido.', ['', 'escribir', 'En la columna B tengo el importe de cada pedido. ', 2400]),
    t('Y lo que quieres que salga: en la columna ce, seis euros si el pedido es de menos de sesenta, y gratis si es de sesenta o más.', ['', 'escribir', 'Quiero en la columna C los gastos de envío: 6 euros si el pedido es de menos de 60 euros y gratis si es de 60 o más. ', 4800]),
    t('Y al final: explícame la fórmula paso a paso. Así sabes lo que hace.', ['', 'escribir', 'Explícame la fórmula paso a paso.', 1600]),
    t('La respuesta, real. Una fórmula con SI y con punto y coma, como se escribe en español.', ['', 'contestar', 'm5-formula', 'si'], ['Una fórmula', 'senalar', '=SI(B2<60;6;0)']),
    t('Y te explica cada parte. Incluso avisa del caso del límite: un pedido de sesenta justos no cumple «menor que sesenta», así que va gratis.', ['Incluso avisa', 'senalar', 'así que un pedido de exactamente 60 € no cumple la condición']),
    t('Aun así, a probarla tú, con tres casos que sepas resolver de cabeza.', ['', 'tabla', 'Prueba en la hoja de cálculo', ['Importe en B', 'Debe salir', 'Sale con la fórmula'], [['25 €', '6 € de envío', SI], ['90 €', 'Gratis, 0 €', SI], ['60 €, justo en el límite', 'Gratis, 0 €', SI]], 'Datos inventados', 40]),
    t('Uno claramente por debajo: veinticinco euros, seis de envío.', ['', 'fila', 0], ['seis de envío', 'celda', 0, 0]),
    t('Uno claramente por encima: noventa, gratis.', ['', 'fila', 1], ['gratis', 'celda', 1, 0]),
    t('Y el importante, uno justo en el límite. Sesenta euros tienen que ir gratis.', ['', 'fila', 2], ['tienen que ir gratis', 'celda', 2, 0]),
    t('En el límite es donde más fallan las fórmulas: un «mayor que» donde hacía falta un «mayor o igual», o al revés. Esta lo hace bien. Si los tres salen, ya la puedes arrastrar al resto.', ['', 'fila', -1]),
    t('En la práctica tienes una fórmula con el fallo en el límite. A ver si lo encuentras.', fin),
  ] },
  analizar: { nota, portada: ['Analizar unos datos', 'Módulo 5 · Vídeo 2 de 2'], despedida: ['Pide de dónde sale cada cifra', 'Ahora te toca: la lectura y la práctica.'], tramos: [
    t('También puedes adjuntar una hoja pequeña y preguntar qué ha pasado. Sirve muy bien para saber dónde mirar. Y las cifras, siempre se comprueban.', inicio),
    t('Una tienda de bicicletas adjunta sus ventas de enero a junio, por línea de negocio, en un archivo CSV. Son inventadas, y no identifican a nadie.', ['', 'pantalla', 'm5-ventas.png', 'Un archivo adjunto', 'Captura real · chat de incógnito'], ['', 'foco', 65.2, 14.5, 10.6, 7.4]),
    t('Pregunta qué mes fue el mejor, qué línea crece y cuál baja. Y pide una cosa importante: de qué filas sale cada cifra.', ['', 'foco', 32.8, 22.4, 42.8, 7.6]),
    t('Esta es la respuesta real. El mejor mes, mayo, con la suma de su fila a la vista.', ['', 'ver', 'trabajo'], ['', 'escribir', 'Tengo una tienda de bicicletas. Te adjunto las ventas en euros de enero a junio. ¿Qué mes fue el mejor, qué línea crece y cuál baja? Dime de qué filas sale cada cifra.', 1500], ['', 'contestar', 'm5-ventas', 'si'], ['El mejor mes', 'senalar', 'Es la suma de la fila de Mayo: 7.400 + 8.100 + 2.600 + 1.410.']),
    t('Como te enseña de dónde sale cada número, comprobarlo es fácil. Sumamos la fila de mayo en la hoja: diecinueve mil quinientos diez. Cuadra.'),
    t('Y te dice algo que quizá no habías visto: las bicis de montaña bajan desde abril.', ['', 'senalar', 'Sube hasta un máximo de 8.300 € en Abril y desde entonces cae.']),
    t('Esto es lo más útil del análisis: te dice dónde mirar. La decisión, qué hacer con las bicis de montaña, es tuya.'),
    t('Las dos o tres cifras que vayas a usar, compruébalas en la hoja. Y para cuentas que vas a repetir cada mes, pídele la fórmula y que la cuenta la haga tu hoja.', ['', 'lista', 'Analizar datos con Claude', [['Pide de qué filas sale cada cifra.'], ['Comprueba en la hoja las que vas a usar.'], ['Para lo que se repite, pide la fórmula.']]], ['', 'paso', 0], ['Y para cuentas', 'paso', 2]),
    t('Una cosa más: una tabla de ventas por producto no identifica a nadie. Una de clientes con nombres o teléfonos, sí. Antes de adjuntar, quita esas columnas.', ['', 'paso', -1], ['Antes de adjuntar', 'pie', 'Antes de adjuntar, quita los datos personales.']),
    t('Ahora te toca: en la práctica pruebas una fórmula de gastos de envío.', fin),
  ] },
};
