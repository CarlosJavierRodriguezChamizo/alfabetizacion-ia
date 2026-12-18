/** Reto «¿Real o falso?»: los diez casos y el cálculo del resultado. Lo usan la página (juego y
 *  resultado) y la API (que recalcula los puntos con lo que se envía, para el correo y el lead).
 *  Las marcas, personas y números de los casos son inventados. Las direcciones usan el dominio reservado
 *  .example (RFC 2606) y las cuentas van tapadas: así ningún filtro antiphishing confunde esta página con
 *  una estafa de verdad ni se anuncia un dominio que alguien podría registrar. Las fotos marcadas como IA, el audio
 *  y el vídeo están hechos con IA a propósito y se dice al responder (art. 50 del Reglamento de IA). */

export type Verdad = 'real' | 'falso';

interface Base { id: string; verdad: Verdad; contexto: string; si: string; no: string; explica: string; hacer: string }
export type Caso = Base & (
  | { tipo: 'sms'; remitente: string; texto: string }
  | { tipo: 'correo'; de: string; direccion: string; asunto: string; cuerpo: string[] }
  | { tipo: 'whatsapp'; contacto: string; mensajes: string[] }
  | { tipo: 'factura'; emisor: string; numero: string; concepto: string; importe: string; iban: string }
  | { tipo: 'foto'; src: string; ancho: number; alto: number; alt: string; credito?: string }
  | { tipo: 'audio'; src: string; transcripcion: string }
  | { tipo: 'video'; src: string; poster: string; transcripcion: string });

/** Botones: el primero responde «real» y el segundo «falso». */
const REAL_FALSO = { si: 'Es real', no: 'Es falso' };
const FOTO = { si: 'Foto real', no: 'Hecha con IA' };

export const CASOS: Caso[] = [
  {
    id: 'sms-banco', tipo: 'sms', verdad: 'falso', ...REAL_FALSO,
    contexto: 'Te llega este SMS, en el mismo hilo donde tu banco te manda las claves.',
    remitente: 'BancaNorte',
    texto: 'BancaNorte: hemos retenido un cargo de 489,90 € en tu tarjeta. Si no lo reconoces, verifica tus datos antes de 2 horas en bancanorte-verificacion.example/acceso',
    explica: 'Es falso. El banco no te manda enlaces para «verificar datos», y la prisa («antes de 2 horas») está para que no pienses. La dirección no es la del banco: es otra que se le parece. Que salga en el mismo hilo que los mensajes buenos no demuestra nada: el nombre del remitente se puede falsificar.',
    hacer: 'No pulses. Abre la aplicación del banco tú, o llama al número que viene detrás de la tarjeta.',
  },
  {
    id: 'foto-zapatero', tipo: 'foto', verdad: 'real', ...FOTO,
    contexto: 'Un proveedor nuevo te manda la foto del dueño del taller para presentarse.',
    src: '/reto/foto-zapatero', ancho: 760, alto: 507, alt: 'Un zapatero de unos sesenta años sonríe en su taller, con herramientas detrás', credito: 'Foto: Freepik',
    explica: 'Es real: una foto hecha con cámara, de un banco de imágenes. Si has dudado, es normal. Hoy una foto real y una hecha con IA se parecen tanto que mirarla no basta.',
    hacer: 'Una foto no demuestra que alguien exista. Si vas a pagar o firmar, comprueba la empresa por otra vía: su web, su CIF, una llamada.',
  },
  {
    id: 'correo-iban', tipo: 'correo', verdad: 'falso', ...REAL_FALSO,
    contexto: 'Un proveedor con el que trabajas desde hace años te escribe esto.',
    de: 'Rocío Llorente · Administración', direccion: 'administracion@distribucioneslorente.example', asunto: 'Cambio de cuenta bancaria',
    cuerpo: ['Buenos días:', 'Por una auditoría interna hemos cambiado de entidad bancaria. A partir de hoy, os rogamos que las facturas pendientes se abonen en la nueva cuenta: ES21 •••• •••• •••• •••• 3456.', 'La factura F-2026-0412 vence este viernes. Gracias por vuestra rapidez.', 'Un saludo,\nRocío Llorente'],
    explica: 'Es falso. Mira la dirección: «distribucioneslorente», le falta una L. Pero aunque llegara desde la dirección buena (a veces les roban el correo de verdad), un cambio de cuenta nunca se acepta por correo. Con IA, estos correos ya llegan sin una falta y con el tono exacto del proveedor.',
    hacer: 'Llama al proveedor al teléfono que ya tenías, no al que venga en el correo. Hasta que no lo confirme, se paga en la cuenta de siempre.',
  },
  {
    id: 'audio-jefe', tipo: 'audio', verdad: 'falso', si: 'Es su voz', no: 'Es IA',
    contexto: 'Te llega este audio por WhatsApp. La voz es la de tu jefe.',
    src: '/reto/audio-jefe.mp3',
    transcripcion: 'Oye, soy yo. Estoy entrando en una reunión y no puedo hablar. Necesito que hagas hoy una transferencia a un proveedor nuevo: son cuatro mil ochocientos euros. Ahora te paso el número de cuenta por aquí. Es urgente, ¿vale? Luego te lo explico.',
    explica: 'Es IA. Es la voz del formador de este curso, clonada con IA a partir de unos minutos de grabación. Nunca ha dicho esas palabras. Para imitar a tu jefe basta con un vídeo suyo en LinkedIn o un audio que haya reenviado alguien.',
    hacer: 'Ningún pago se aprueba por audio, llamada o videollamada. Cuelga con educación y llámale tú a su número de siempre.',
  },
  {
    id: 'correo-gestoria', tipo: 'correo', verdad: 'real', ...REAL_FALSO,
    contexto: 'Tu gestora te escribe desde la dirección de siempre.',
    de: 'Pepa Ruiz · Asesoría Ruiz', direccion: 'pepa@asesoriaruiz.example', asunto: 'Facturas del trimestre',
    cuerpo: ['Hola, Marta:', 'El 30 de enero vence el IVA del cuarto trimestre. Cuando puedas, súbeme las facturas de octubre a diciembre a la carpeta de siempre.', 'Si tienes cualquier duda, llámame y lo vemos.', 'Un abrazo,\nPepa'],
    explica: 'Es real. No pide dinero ni contraseñas, no trae enlaces, no tiene una prisa rara y te ofrece llamar. Desconfiar de todo tampoco sirve: lo que hay que mirar son los cambios, la prisa y que te pidan dinero o claves.',
    hacer: 'Fíjate en lo que cambia. Si un día te pidiera subirlas a otra web o pagar en otra cuenta, llámala antes.',
  },
  {
    id: 'foto-ia', tipo: 'foto', verdad: 'falso', ...FOTO,
    contexto: 'Una tienda online te enseña a su «encargada de atención al cliente».',
    src: '/reto/foto-ia', ancho: 640, alto: 640, alt: 'Una mujer de unos cincuenta años, con gafas en la cabeza, detrás del mostrador de una ferretería',
    explica: 'Es IA. Esta mujer no existe: la hizo una IA en segundos con una frase. Antes se notaba en las manos o en los ojos. Cada vez se nota menos, así que no merece la pena buscar el fallo.',
    hacer: 'No te fíes de una cara para fiarte de una empresa. Busca su CIF, su dirección y opiniones fuera de su propia web.',
  },
  {
    id: 'whatsapp-hijo', tipo: 'whatsapp', verdad: 'falso', ...REAL_FALSO,
    contexto: 'Te escribe un número que no tienes guardado.',
    contacto: '+34 642 18 93 07',
    mensajes: ['Hola mamá, se me ha caído el móvil al agua 😩 este es mi número nuevo, guárdalo', '¿Me haces un favor? Tengo que pagar una factura hoy y con el móvil nuevo no me deja entrar en el banco', 'Te paso los datos y mañana te lo devuelvo ❤️'],
    explica: 'Es falso. Es el timo del «hijo con número nuevo»: un número desconocido, una excusa para no llamar y dinero con prisa. Ahora también llega con audios hechos con IA que imitan la voz de tu hijo.',
    hacer: 'Llama al número de siempre de tu hijo o hija. Si no contesta, se espera. Y acordad en casa una palabra clave para las urgencias.',
  },
  {
    id: 'factura-habitual', tipo: 'factura', verdad: 'real', ...REAL_FALSO,
    contexto: 'Llega la factura de diciembre de tu proveedor de material. La comparas con la de noviembre: misma cuenta y un importe parecido.',
    emisor: 'Suministros Gómez, S.L.', numero: 'F-2026-1187', concepto: 'Material de oficina · diciembre', importe: '312,40 €', iban: 'ES76 •••• •••• •••• •••• 1332',
    explica: 'Es real. Mismo proveedor, misma cuenta que tienes guardada e importe normal. Lo que hiciste es justo lo que hay que hacer: comparar con lo de siempre. La alarma salta cuando algo cambia.',
    hacer: 'Págala como siempre. Guarda la cuenta del proveedor en un sitio fijo y compárala con cada factura.',
  },
  {
    id: 'video-director', tipo: 'video', verdad: 'falso', si: 'Es él', no: 'Es IA',
    contexto: 'Te conectas a una videollamada con el director financiero de tu empresa. Así empieza.',
    src: '/reto/video-director.mp4', poster: '/reto/video-director.jpg',
    transcripcion: 'Hola, ¿me oís bien? Perfecto. Esperamos un minuto a que entre Ana y empezamos con los números del trimestre.',
    explica: 'Es IA. Esa persona no existe: es una foto generada con IA y puesta a hablar con la voz del formador, clonada. Se monta en pocos minutos. Unos minutos después, en una llamada así, llega la petición: un pago urgente y confidencial. Con una videollamada de este tipo le sacaron unos 25 millones de dólares a la ingeniería Arup en 2024: el empleado vio en pantalla al director y a varios compañeros, y ninguno era real.',
    hacer: 'Si en una videollamada te piden un pago «confidencial» y con prisa, cuelga, llama tú al número de siempre y que el pago lo aprueben dos personas.',
  },
  {
    id: 'foto-consultora', tipo: 'foto', verdad: 'real', ...FOTO,
    contexto: 'Una consultora con la que tienes reunión la semana que viene te manda su foto de perfil.',
    src: '/reto/foto-consultora', ancho: 760, alto: 760, alt: 'Una mujer rubia de unos cincuenta y cinco años sonríe con la mano bajo la barbilla, delante de un portátil', credito: 'Foto: Freepik',
    explica: 'Es real: una foto hecha con cámara, de un banco de imágenes. Si dijiste IA, no pasa nada: le pasa a casi todo el mundo. Es justo lo que queremos que veas.',
    hacer: 'Si de oído y a la vista no se distingue, no te juegues nada a adivinarlo. Comprueba por otro canal cuando haya dinero o datos de por medio.',
  },
];

export type Respuestas = Record<string, Verdad>;
export type Nivel = 'alto' | 'medio' | 'bajo';

export interface ResultadoReto { puntos: number; total: number; nivel: Nivel; titular: string; resumen: string; fallos: string[] }

export function calcularReto(r: Respuestas): ResultadoReto {
  const fallos = CASOS.filter((c) => r[c.id] !== c.verdad).map((c) => c.id);
  const total = CASOS.length, puntos = total - fallos.length;
  const nivel: Nivel = puntos >= 9 ? 'alto' : puntos >= 6 ? 'medio' : 'bajo';
  const textos: Record<Nivel, [string, string]> = {
    alto: ['Tienes buen ojo', 'Aun así, al que mejor ve también se la cuelan un viernes a las dos, con prisa y con la voz de su jefe. Lo que protege a tu empresa no es tu ojo: es que todo el equipo siga la misma regla.'],
    medio: ['Te la habrían colado alguna vez', 'Has acertado bastantes, pero en un día normal, con prisa, alguno de estos te habría costado dinero. Y en tu empresa no eres el único que recibe estos mensajes.'],
    bajo: ['Hoy te la habrían colado', 'No es falta de cuidado: la IA hace que los engaños se vean y se oigan como los de verdad. Por eso no funciona adivinar. Funciona tener una regla y que la conozca todo el equipo.'],
  };
  const [titular, resumen] = textos[nivel];
  return { puntos, total, nivel, titular, resumen, fallos };
}

/** Clave de sessionStorage con la que la página del reto pasa el resultado a /reto/resultado. Sin el correo. */
export const CLAVE_RESULTADO = 'aeia:reto';
