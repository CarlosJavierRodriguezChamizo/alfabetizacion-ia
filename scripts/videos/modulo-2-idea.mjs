/** Módulo 2, vídeo 1: qué compensa delegar. */
export const portada = ['Qué compensa delegar', 'Módulo 2 · Vídeo 1 de 4'], despedida = ['Cuesta hacerla, es fácil comprobarla y va sin datos', 'Siguiente vídeo: cómo se pide.'];
export const locucion = 'largos/idea.mp3';
const si = ['Sí', 1], no = ['No', 0];
const fila = (n, a, b, c) => async ({ hoja, frase }) => { await hoja.fila('tabla', n); await frase(a); await hoja.celda('tabla', n, 0); await frase(b); await hoja.celda('tabla', n, 1); await frase(c); await hoja.celda('tabla', n, 2); };
export const tramos = [
  { texto: '¿Qué trabajo le darías a alguien muy rápido, que escribe muy bien y que a veces se equivoca sin avisar? De eso va este módulo.', hacer: async ({ hoja }) => { await hoja.ver('inicio'); } },
  { texto: 'Para responder bastan dos preguntas. La primera: ¿te cuesta hacerlo? La segunda: ¿es fácil comprobar si está bien?', hacer: async ({ hoja }) => { await hoja.filas('tabla', [
    ['Resumir un correo de dos páginas', si, si, ['Se delega', 1]], ['Ideas para el escaparate', si, si, ['Se delega', 1]], ['Tus días de vacaciones, de memoria', si, no, ['Se mira en el convenio', 0]],
    ['Sumar 60 tiques', si, no, ['Pídele la fórmula', 0]], ['Elegir a quién contratas', si, no, ['Eliges tú', 0]]]); await hoja.ver('tabla'); } },
  { texto: 'Empezamos por un correo de dos páginas que acabas de recibir. Leerlo y resumirlo te cuesta. Comprobar el resumen es fácil, porque tienes el correo delante. Sí y sí: se delega.', hacer: fila(0, 'Leerlo', 'Comprobar', 'se delega') },
  { texto: 'Ideas para el escaparate de Navidad. Pensar diez cuesta. Saber si una es mala, nada: la tachas. También se delega.', hacer: fila(1, 'Pensar diez', 'Saber si', 'También') },
  { texto: 'Ahora, cuántos días de vacaciones tienes según tu convenio. Buscarlo cuesta, sí. Pero si el asistente contesta de memoria, puede darte la cifra de otro convenio, y no te vas a enterar. Eso se mira en el convenio.', hacer: fila(2, 'Buscarlo', 'y no te vas', 'Eso se mira') },
  { texto: 'Sumar sesenta tiques. Parece perfecto para una máquina, pero un asistente que escribe puede fallar en una cuenta larga, y para comprobarlo tendrías que sumarlos otra vez. Pídele la fórmula, y que sume la hoja de cálculo.', hacer: fila(3, 'Parece', 'y para comprobarlo', 'Pídele') },
  { texto: 'Y hay una tarea que no se delega aunque cueste: decidir sobre una persona. A quién contratas o a quién llamas la atención. El asistente puede ayudarte a preparar las preguntas, pero eliges tú.', hacer: fila(4, 'decidir', 'A quién', 'pero eliges') },
  { texto: 'Falta una condición. Si en la tarea hay nombres, teléfonos o datos de salud, se quitan antes. Siempre.', hacer: async ({ hoja, frase }) => { await hoja.fila('tabla', -1); await frase('Si en la tarea'); await hoja.regla('Y siempre: los nombres, teléfonos y datos de salud se quitan antes.'); } },
  { texto: 'Así que busca en tu semana algo que te cueste hacer, que sea fácil de comprobar y que no lleve datos de nadie. En el siguiente vídeo vas a ver cómo se pide.', hacer: async ({ hoja }) => { await hoja.ver('fin'); } },
];
