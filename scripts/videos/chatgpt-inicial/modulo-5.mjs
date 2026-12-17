/** Curso «Usar ChatGPT en tu trabajo», módulo 5. Respuestas reales de ChatGPT gratuito, sin sesión (17-12-2026). */
import { t, inicio, fin } from '../guion.mjs';
const nota = 'Ejemplo inventado · Respuestas reales de ChatGPT, sin retocar';
const VENTAS = 'Tengo una panadería. Estas son las ventas en euros de octubre y noviembre por producto. ¿Qué producto ha bajado más, en euros y en porcentaje? Dime de qué filas sale cada cifra. Pan de barra: 4.120 y 4.300. Pan integral: 1.380 y 1.150. Bollería: 2.640 y 2.210. Tartas por encargo: 1.900 y 2.450. Empanadas: 760 y 690.';
const SI = ['Sí', 1];
export default {
  formula: { nota, portada: ['Pedir una fórmula y probarla', 'Módulo 5 · Vídeo 1 de 2'], despedida: ['Tres casos, uno en el límite', 'Siguiente vídeo: analizar unos datos.'], tramos: [
    t('Mucha gente se pelea con Excel por no recordar cómo se escribe una fórmula. ChatGPT la escribe en un momento y te la explica. Lo que no hace es probarla en tu hoja.', inicio),
    t('Pedimos una para calcular comisiones. Primero, el programa y el idioma: uso Excel en español.', ['', 'ver', 'trabajo'], ['uso Excel', 'escribir', 'Uso Excel en español. ', 1300]),
    t('Dónde están los datos: en la columna be, lo que ha vendido cada persona en el mes.', ['', 'escribir', 'En la columna B tengo lo que ha vendido cada persona en el mes. ', 2800]),
    t('Y lo que quieres que salga: en la columna ce, un tres por ciento si vende menos de cinco mil euros, y un cinco por ciento si vende cinco mil o más.', ['', 'escribir', 'Quiero en la columna C la comisión: un 3 % si vende menos de 5.000 euros y un 5 % si vende 5.000 o más. ', 4800]),
    t('Y al final: explícame la fórmula paso a paso. Así sabes lo que hace.', ['', 'escribir', 'Explícame la fórmula paso a paso.', 1600]),
    t('Esta es la respuesta, real. Una fórmula con SI y con punto y coma, como se escribe en español.', ['', 'contestar', 'm5-formula', 'si'], ['Una fórmula', 'senalar', '=SI(B2<5000;B2*3%;B2*5%)']),
    t('Si no le dices «en español», puede que te la dé en inglés, con IF y con comas. Y en un Excel en español, no funciona.'),
    t('Ahora, a probarla, con tres casos que sepas resolver de cabeza.', ['', 'tabla', 'Prueba en la hoja de cálculo', ['Ventas en B', 'Debe salir', 'Sale con la fórmula'], [['2.000 €', '60 €', SI], ['8.000 €', '400 €', SI], ['5.000 €, justo en el límite', '250 €', SI]], 'Datos inventados', 40]),
    t('Uno claramente por debajo: dos mil euros, sesenta de comisión.', ['', 'fila', 0], ['sesenta', 'celda', 0, 0]),
    t('Uno claramente por encima: ocho mil, cuatrocientos.', ['', 'fila', 1], ['cuatrocientos', 'celda', 1, 0]),
    t('Y el importante, uno justo en el límite. Cinco mil euros tienen que dar doscientos cincuenta, el cinco por ciento.', ['', 'fila', 2], ['el cinco por ciento', 'celda', 2, 0]),
    t('En el límite es donde más fallan las fórmulas: un «menor que» donde hacía falta un «menor o igual», o al revés. Esta lo hace bien. Si los tres salen, ya la puedes arrastrar al resto.', ['', 'fila', -1]),
    t('En la práctica tienes una fórmula con el fallo en el límite. A ver si lo encuentras.', fin),
  ] },
  analizar: { nota, portada: ['Analizar unos datos', 'Módulo 5 · Vídeo 2 de 2'], despedida: ['Para saber dónde mirar', 'Ahora te toca: la lectura y la práctica.'], tramos: [
    t('También puedes pegar una tabla pequeña y preguntar qué ha pasado. Sirve muy bien para saber dónde mirar. Con las cifras, hay que desconfiar. Vas a ver por qué.', inicio),
    t('Una panadería pega sus ventas de octubre y noviembre, por producto. Son inventadas, y no identifican a nadie.', ['', 'ver', 'trabajo'], ['', 'clase', 'letra-menor'], ['', 'escribir', VENTAS, 5600]),
    t('Pregunta qué producto ha bajado más, en euros y en porcentaje. Y pide una cosa importante: de qué filas sale cada cifra.', ['', 'subrayar', ['¿Qué producto ha bajado más, en euros y en porcentaje?']], ['de qué filas', 'subrayar', ['Dime de qué filas sale cada cifra.']]),
    t('La respuesta, real, empieza así: el que más ha bajado es la bollería, en euros y en porcentaje.', ['', 'contestar', 'm5-ventas', 'no'], ['el que más', 'senalar', 'tanto en euros como en porcentaje']),
    t('La tabla está bien hecha. Bollería, de dos mil seiscientos cuarenta a dos mil doscientos diez: cuatrocientos treinta euros menos.', ['', 'senalar', '-430 €']),
    t('Pero sigue leyendo hasta el final. En porcentaje, el que más baja es el pan integral, con un dieciséis con sesenta y siete por ciento.', ['En porcentaje', 'senalar', 'Pan integral, con un']),
    t('Se contradice: arriba dice una cosa y abajo, otra. Las cuentas de cada fila están bien. Lo que falla es justo la frase que vas a recordar.'),
    t('Por eso se pide de qué filas sale cada cifra. Así compruebas en la hoja las dos o tres que vas a usar, y el error se ve en un momento.'),
    t('Y para cuentas largas, mejor pedirle la fórmula que lo calcula, y que la cuenta la haga la hoja.'),
    t('Una cosa más: una tabla de ventas por producto no identifica a nadie. Una de clientes con nombres o teléfonos, sí. Antes de pegar, quita esas columnas.'),
    t('Ahora te toca: en la práctica pruebas una fórmula de comisiones.', fin),
  ] },
};
