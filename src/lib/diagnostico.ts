/** Preguntas y cálculo del diagnóstico. Lo usan la página (resultado inmediato) y la API
 *  (informe en PDF), así que el resultado es el mismo en los dos sitios. */
import type { PlanId } from '../consts.js';

export interface Pregunta { id: string; texto: string; ayuda?: string; varias?: boolean; opciones: { v: string; t: string }[] }

export const PREGUNTAS: Pregunta[] = [
  { id: 'plantilla', texto: '¿Cuántas personas sois en la empresa?', opciones: [
    { v: '1-10', t: 'Hasta 10' }, { v: '11-50', t: 'De 11 a 50' }, { v: '51-250', t: 'De 51 a 250' }, { v: '251', t: 'Más de 250' }] },
  { id: 'sector', texto: '¿A qué os dedicáis?', opciones: [
    { v: 'asesoria', t: 'Asesoría, gestoría o despacho' }, { v: 'salud', t: 'Clínica o salud' }, { v: 'comercio', t: 'Comercio o tienda online' },
    { v: 'industria', t: 'Taller, industria o construcción' }, { v: 'servicios', t: 'Otros servicios' }] },
  { id: 'herramientas', texto: '¿Qué herramientas con IA se usan ya?', ayuda: 'Marca todas las que conozcas. Cuentan también las que cada uno usa por su cuenta.', varias: true, opciones: [
    { v: 'chat', t: 'ChatGPT, Gemini, Claude o similar' }, { v: 'copilot', t: 'Copilot u otra IA dentro de la ofimática' }, { v: 'imagen', t: 'Generadores de imagen, voz o vídeo' },
    { v: 'integrada', t: 'IA dentro del CRM, el ERP u otro programa' }, { v: 'nose', t: 'No lo sé' }, { v: 'ninguna', t: 'Ninguna' }] },
  { id: 'cuentas', texto: '¿Con qué cuentas las usan?', opciones: [
    { v: 'empresa', t: 'Cuentas de empresa, contratadas por nosotros' }, { v: 'mezcla', t: 'Unas de empresa y otras personales' }, { v: 'personales', t: 'Cuentas personales o gratuitas' }, { v: 'nose', t: 'No lo sé' }] },
  { id: 'datos', texto: '¿Alguien ha pegado en una IA datos de clientes o de empleados?', ayuda: 'Nombres, correos, nóminas, historiales, contratos…', opciones: [
    { v: 'no', t: 'No, está prohibido y lo comprobamos' }, { v: 'avisado', t: 'Creo que no' }, { v: 'si', t: 'Sí, alguna vez' }, { v: 'nose', t: 'No lo sé' }] },
  { id: 'personas', texto: '¿Usáis IA para decidir sobre personas?', ayuda: 'Por ejemplo, filtrar currículos, evaluar empleados o decidir a quién se le da un servicio.', opciones: [
    { v: 'no', t: 'No' }, { v: 'apoyo', t: 'Sí, como apoyo: decide una persona' }, { v: 'si', t: 'Sí, y a veces decide el programa' }, { v: 'nose', t: 'No lo sé' }] },
  { id: 'formacion', texto: '¿Ha recibido el equipo formación sobre IA?', opciones: [
    { v: 'todos', t: 'Sí, todos, y está apuntado' }, { v: 'sinregistro', t: 'Sí, pero no hay registro' }, { v: 'algunos', t: 'Solo algunas personas' }, { v: 'nadie', t: 'Nadie' }] },
  { id: 'politica', texto: '¿Tenéis por escrito qué se puede hacer con la IA y qué no?', opciones: [
    { v: 'si', t: 'Sí, y el equipo la conoce' }, { v: 'guardada', t: 'Sí, pero nadie la ha leído' }, { v: 'no', t: 'No' }] },
  { id: 'revision', texto: 'Cuando la IA redacta algo, ¿quién lo revisa antes de que salga?', opciones: [
    { v: 'siempre', t: 'Siempre lo revisa una persona' }, { v: 'aveces', t: 'Depende de la prisa' }, { v: 'nadie', t: 'Nadie en concreto' }, { v: 'nose', t: 'No lo sé' }] },
];

export type Respuestas = Record<string, string | string[]>;
export interface Falta { titulo: string; porque: string; hacer: string }
export interface Resultado { nivel: 'bajo' | 'medio' | 'alto'; titular: string; resumen: string; faltas: Falta[]; bien: string[]; plan: PlanId | null; motivoPlan: string }

export function calcular(r: Respuestas): Resultado {
  const faltas: (Falta & { peso: number })[] = [];
  const bien: string[] = [];
  const falta = (peso: number, titulo: string, porque: string, hacer: string) => faltas.push({ peso, titulo, porque, hacer });
  const herramientas = ([] as string[]).concat(r.herramientas ?? []);
  const usaIA = herramientas.some((h) => h !== 'ninguna');

  if (r.personas === 'si' || r.personas === 'nose')
    falta(4, 'Aclarar si la IA decide sobre personas', 'El Reglamento trata de forma especial la IA que se usa en selección y gestión de personal.', 'Haz una lista de esos usos y pon a una persona con nombre y apellidos a revisar cada decisión.');
  else if (r.personas === 'apoyo') falta(2, 'Documentar la revisión humana en decisiones sobre personas', 'Que decida una persona es lo correcto, pero conviene poder enseñarlo.', 'Apunta quién revisa, qué mira y cuándo puede apartarse de lo que dice la herramienta.');
  else bien.push('La IA no decide sobre personas.');

  if (r.datos === 'si' || r.datos === 'nose')
    falta(4, 'Cortar el paso a los datos personales', 'Pegar datos de clientes o empleados en una cuenta cualquiera es tratarlos sin control, y ahí se aplica el RGPD.', 'Define qué datos no se pegan nunca y enseña al equipo a anonimizar.');
  else if (r.datos === 'avisado') falta(2, 'Comprobar lo de los datos personales', '“Creo que no” suele querer decir que nadie lo ha preguntado.', 'Pregúntalo al equipo, sin buscar culpables, y dales una regla clara.');
  else bien.push('Los datos personales están fuera de la IA.');

  if (usaIA && r.cuentas !== 'empresa')
    falta(2, 'Pasar a cuentas de empresa', 'Con cuentas personales no controlas las condiciones ni qué pasa cuando alguien se va.', 'Elige una herramienta, contrátala a nombre de la empresa y cierra el resto.');
  else if (usaIA) bien.push('Usáis cuentas contratadas por la empresa.');

  if (r.formacion === 'nadie' || r.formacion === 'algunos')
    falta(3, 'Formar a quien usa IA', 'El artículo 4 del Reglamento de IA pide a las empresas que la usan medidas para que su gente la entienda. No fija un nivel ni exige un certificado.', 'Da una formación corta y práctica, distinta según el puesto.');
  else if (r.formacion === 'sinregistro') falta(2, 'Dejar registro de la formación', 'La Comisión Europea señala que basta un registro interno, pero hay que tenerlo.', 'Apunta quién se formó, cuándo, cuánto tiempo y en qué.');
  else bien.push('El equipo está formado y hay registro.');

  if (r.politica === 'no') falta(2, 'Escribir la política de uso', 'Sin una regla escrita, cada persona pone la suya.', 'Una o dos páginas: herramientas permitidas, datos prohibidos, quién revisa y a quién se pregunta.');
  else if (r.politica === 'guardada') falta(1, 'Dar a conocer la política', 'Una norma que nadie ha leído no cambia nada.', 'Léela con el equipo en diez minutos y pide que la firmen.');
  else bien.push('Tenéis una política escrita y conocida.');

  if (r.revision !== 'siempre') falta(2, 'Fijar quién revisa', 'La IA se equivoca con seguridad y buena redacción. Si nadie lo mira, el error sale con vuestra firma.', 'Nada generado con IA sale de la empresa sin que una persona concreta lo haya comprobado.');
  else bien.push('Una persona revisa todo lo que sale.');

  const puntos = faltas.reduce((a, f) => a + f.peso, 0);
  const nivel = puntos >= 9 ? 'alto' : puntos >= 4 ? 'medio' : 'bajo';
  faltas.sort((a, b) => b.peso - a.peso);
  const plan: PlanId | null = r.plantilla === '1-10' ? 'equipo' : r.plantilla === '11-50' ? 'empresa' : r.plantilla === '51-250' ? 'grande' : null;
  return {
    nivel, bien, plan, faltas: faltas.map(({ peso: _, ...f }) => f),
    titular: { alto: 'Hay bastante por ordenar', medio: 'Vais a medias', bajo: 'Vais bien encaminados' }[nivel],
    resumen: {
      alto: (usaIA ? 'Se está usando IA sin reglas claras.' : 'Todavía no usáis IA, y cuando empecéis no habrá reglas.') + ' Tiene arreglo, y casi todo se resuelve con formación y dos páginas por escrito.',
      medio: 'Hay cosas bien hechas y huecos concretos. Son estos, por orden de importancia.',
      bajo: faltas.length ? 'Lo importante está cubierto. Quedan detalles y, sobre todo, mantenerlo al día.' : 'No os falta nada de lo que preguntamos. Ahora toca mantenerlo al día.',
    }[nivel],
    motivoPlan: plan ? 'Es el que corresponde a vuestro tamaño.' : 'Para más de 250 personas no tenemos un plan cerrado: escríbenos y lo vemos.',
  };
}
