/** Un tramo: lo que se dice y lo que pasa en pantalla. Cada paso es [frase en la que ocurre, acción de hoja.html, ...datos];
 *  sin frase, ocurre al empezar el tramo. La frase tiene que caber entre dos signos de puntuación. */
export const t = (texto, ...pasos) => ({ texto, hacer: async ({ hoja, frase }) => { for (const [cuando, que, ...datos] of pasos) { if (cuando) await frase(cuando); await hoja[que](...(que === 'fila' || que === 'celda' ? ['tabla'] : []), ...datos); } } });
export const inicio = ['', 'ver', 'inicio'], fin = ['', 'ver', 'fin'];
export const SI = ['Sí', 1], NO = ['No', 0];
