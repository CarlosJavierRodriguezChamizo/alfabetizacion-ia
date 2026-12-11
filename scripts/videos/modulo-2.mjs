/** Guion del vídeo del módulo 2. Cada tramo: locución, subtítulos [segundo, texto] y lo que pasa en pantalla.
 *  Las dos respuestas son reales (Claude, 11-12-2026) y van sin retocar; no se cambian a mano. */
const VAGA = `<p><b>Asunto:</b> Retraso en la entrega de <mark class="a">[proyecto]</mark>: nueva fecha, <mark class="a">[fecha]</mark></p><p>Hola, <mark class="a">[nombre]</mark>:</p><p>Te escribo para avisarte de que no vamos a llegar a la entrega de <mark class="a">[proyecto]</mark> prevista para el <mark class="a">[fecha original]</mark>. La nueva fecha es el <mark class="a">[nueva fecha]</mark>.</p><p>El motivo es <mark class="a">[causa en una frase]</mark>. Ya estamos <mark class="a">[medida que habéis tomado para resolverlo]</mark>.</p><p>Siento el trastorno. Si este cambio te complica algo, dímelo y vemos qué parte podemos adelantarte.</p><p>Un saludo,<br>[Tu nombre]</p>`;
const BUENA = `<p><b>Asunto:</b> Su coche estará listo el jueves</p><p>Hola, <mark class="b">[nombre]</mark>:</p><p>Su coche estará listo el jueves, y no el martes como le habíamos dicho.</p><p>La pieza que necesitamos para la reparación llega con retraso.</p><p>Le pedimos disculpas por el cambio de fecha.</p><p>Si lo necesita, le dejamos un coche de cortesía <mark class="c">hasta el jueves</mark>: responda a este correo y se lo reservamos.</p><p>Un saludo, <mark class="b">[tu nombre]</mark>, <mark class="b">[nombre del taller]</mark></p>`;
export const voz = 'voz clonada del propietario, con su permiso (ElevenLabs, eleven_multilingual_v2)';
export const tramos = [
  { subs: [[0, 'Hay tareas en las que la inteligencia artificial te ahorra media hora,'], [3.65, 'y otras en las que te la hace perder.'], [5.8, 'Casi siempre depende de cómo se lo pides.'], [8.2, 'En dos minutos vas a ver la misma petición, mal hecha y bien hecha.']],
    hacer: async ({ hoja }) => { await hoja.ver('inicio'); } },
  { subs: [[0, 'Estás en el módulo dos del curso.'], [1.9, 'Aquí tienes la lectura, las cuatro partes de una buena petición,'], [4.85, 'y dos prácticas para hacer con tu propio trabajo.']],
    hacer: async ({ aula, espera }) => { await aula.abrir(); await espera(1); await aula.pulsar('2. Para qué sirve'); await espera(3.1); await aula.bajarA('Las cuatro partes'); await espera(5); await aula.bajarA('Una tarea tuya'); } },
  { subs: [[0, 'Un taller tiene que avisar a un cliente de un retraso.'], [2.35, 'Esto es lo que escribiría casi cualquiera:'], [4.75, '«Escribe un correo para un cliente diciendo que nos retrasamos».']],
    hacer: async ({ hoja, espera }) => { await hoja.ver('trabajo'); await espera(4.7); await hoja.escribir('Escribe un correo para un cliente diciendo que nos retrasamos.', 2900); } },
  { subs: [[0, 'La respuesta no está mal escrita, pero está llena de huecos:'], [3.65, 'el proyecto, la fecha, la causa.'], [6.75, 'El asistente no sabe nada de tu taller,'], [9.1, 'así que casi todo el trabajo sigue siendo tuyo.']],
    hacer: async ({ hoja, espera }) => { await hoja.responder(VAGA, 'no'); await espera(3.2); await hoja.marcar('m1'); } },
  { subs: [[0, 'Vamos a pedirlo otra vez, por partes.'], [2.05, 'Primero, el contexto: quién eres y para quién es.'], [4.7, '«Trabajo en un taller de coches».']],
    hacer: async ({ hoja, espera }) => { await hoja.limpiar(); await espera(2); await hoja.partes([0], []); await espera(4.7); await hoja.escribir('Trabajo en un taller de coches. ', 1600); } },
  { subs: [[0, 'Después, la tarea y el formato: qué tiene que hacer y cuánto debe ocupar.'], [4.1, '«Escribe un correo de seis líneas para un cliente».']],
    hacer: async ({ hoja, espera }) => { await hoja.partes([1, 3], [0]); await espera(4.1); await hoja.escribir('Escribe un correo de seis líneas para un cliente: ', 2600); } },
  { subs: [[0, 'Luego, el material: los datos que solo sabes tú.'], [3.1, 'El coche estará el jueves y no el martes, porque la pieza llega tarde.'], [6.9, 'Fíjate en que no damos el nombre del cliente ni la matrícula. No hacen falta.']],
    hacer: async ({ hoja, espera }) => { await hoja.partes([2], [0, 1]); await espera(3.1); await hoja.escribir('su coche estará listo el jueves y no el martes, porque la pieza llega tarde. ', 3600); } },
  { subs: [[0, 'Y al final, lo que quieres y lo que no.'], [3.25, '«Pide disculpas una vez, ofrece coche de cortesía y no inventes más motivos».'], [8.65, 'Esa última frase evita la mitad de los problemas.']],
    hacer: async ({ hoja, espera }) => { await hoja.partes([3], [0, 1, 2]); await espera(3.2); await hoja.escribir('Pide disculpas una vez, ofrece coche de cortesía y no inventes más motivos.', 4900); } },
  { subs: [[0, 'Esta es la respuesta, sin retocar.'], [1.8, 'Dice qué día, dice por qué y pide disculpas una sola vez.'], [5.5, 'Solo quedan los nombres, y esos los pones tú, fuera del asistente.']],
    hacer: async ({ hoja, espera }) => { await hoja.partes([], [0, 1, 2, 3]); await hoja.responder(BUENA, 'si'); await espera(5.5); await hoja.marcar('m2'); } },
  { subs: [[0, 'Antes de enviarla, compruébala.'], [2.1, 'Aquí pone que el coche de cortesía es «hasta el jueves».'], [5.5, 'Tú no se lo habías dicho: lo ha añadido el asistente.'], [9, 'Si no es verdad, se cambia.']],
    hacer: async ({ hoja, espera }) => { await espera(2.6); await hoja.marcar('m3'); } },
  { subs: [[0, 'Cuando una petición te funcione, guárdala con huecos y úsala la próxima vez.'], [5.3, 'Ahora te toca a ti: elige algo que tengas que escribir esta semana'], [9.15, 'y haz la primera práctica del módulo. Son diez minutos.']],
    hacer: async ({ hoja, espera }) => { await espera(5); await hoja.ver('fin'); } },
];
