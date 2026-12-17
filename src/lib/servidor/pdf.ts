import { PDFDocument, rgb, degrees, type PDFFont, type PDFPage } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import * as F from '../../generado/fuentes.js';
import { MARCA, TEXTO_CERTIFICADO, ITINERARIOS, type Itinerario } from '../../consts.js';
import type { Resultado } from '../diagnostico.js';

const hex = (s: string) => rgb(parseInt(s.slice(0, 2), 16) / 255, parseInt(s.slice(2, 4), 16) / 255, parseInt(s.slice(4), 16) / 255);
const C = { tinta: hex('14213A'), grafito: hex('4B5768'), linea: hex('C5D0DD'), azul: hex('1B4F9C') };
/** El logotipo de public/icono.svg, trazo a trazo. Si cambia allí, cambia aquí. */
const ICONO = [
  ['E9A820', 'M2.6 2.2 33 1.5l28.6 .9 .7 29.3 -.6 30.2 -30.1 .6 -29 -.4L1.7 33Z'],
  ['14213A', 'M25.2 10.2 38.6 9.8l16.8 44.5 -12.3 .3 -11.4 -31.8 -11.1 31.9 -12.2 -.4Z'],
  ['D9432B', 'M18.2 37.6l5.3 -4 6.1 6.6C35.8 31 45.2 22.6 59.8 14.8 49.6 25.7 39.8 37.7 31.6 50.6l-3.4 .2c-2.9 -5 -6.1 -9.3 -10 -13.2Z'],
] as const;
function icono(p: PDFPage, x: number, y: number, lado: number) {
  ICONO.forEach(([c, d], i) => p.drawSvgPath(d, { x, y, scale: lado / 64, color: hex(c), ...(i === 2 && { borderColor: hex('E9A820'), borderWidth: 2.2 }) }));
}
type Fuentes = Record<'titular' | 'texto' | 'negrita', PDFFont>;

async function abrir(titulo: string) {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle(titulo); doc.setAuthor(MARCA); doc.setLanguage('es-ES');
  const f = {} as Fuentes;
  for (const k of ['titular', 'texto', 'negrita'] as const)
    f[k] = await doc.embedFont(Buffer.from(F[k], 'base64'), { subset: true });
  return { doc, f };
}

/** Quita lo que las fuentes no pueden dibujar, para que un emoji en un nombre no rompa el PDF. */
const limpio = (s: string, fuente: PDFFont) => {
  const ok = new Set(fuente.getCharacterSet());
  return [...s.normalize('NFC').replace(/\s+/g, ' ')].filter((c) => ok.has(c.codePointAt(0)!)).join('').trim();
};
function lineas(texto: string, fuente: PDFFont, tam: number, ancho: number) {
  const out: string[] = []; let actual = '';
  for (let palabra of limpio(texto, fuente).split(' ')) {
    while (fuente.widthOfTextAtSize(palabra, tam) > ancho) {
      let n = palabra.length; while (n > 1 && fuente.widthOfTextAtSize(palabra.slice(0, n), tam) > ancho) n--;
      if (actual) { out.push(actual); actual = ''; }
      out.push(palabra.slice(0, n)); palabra = palabra.slice(n);
    }
    const prueba = actual ? `${actual} ${palabra}` : palabra;
    if (fuente.widthOfTextAtSize(prueba, tam) > ancho) { out.push(actual); actual = palabra; } else actual = prueba;
  }
  if (actual) out.push(actual);
  return out;
}
export const fechaLarga = (f: string | Date) => new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeZone: 'Europe/Madrid' }).format(new Date(f));
/** Evita «S. L..» cuando el nombre ya acaba en punto. */
const conPunto = (s: string) => (s.trim().endsWith('.') ? s.trim() : `${s.trim()}.`);
const num = (n: number) => String(n).replace('.', ',');

function sello(p: PDFPage, f: Fuentes, x: number, y: number, anio: number) {
  p.drawCircle({ x, y, size: 56, borderColor: C.azul, borderWidth: 2 });
  p.drawCircle({ x, y, size: 37, borderColor: C.azul, borderWidth: 1 });
  const t = `ALFABETIZACIÓN EN IA · VERIFICADO · ${anio} · `, r = 43, tam = 9;
  [...t].forEach((c, i) => {
    const a = Math.PI + (8 * Math.PI) / 180 - (i / t.length) * 2 * Math.PI;
    const w = f.negrita.widthOfTextAtSize(c, tam) / 2;
    p.drawText(c, { x: x + r * Math.cos(a) - w * Math.sin(a), y: y + r * Math.sin(a) + w * Math.cos(a), size: tam, font: f.negrita, color: C.azul, rotate: degrees((a * 180) / Math.PI - 90) });
  });
  const ancho = f.titular.widthOfTextAtSize('Art. 4', 22) / 2;
  p.drawText('Art. 4', { x: x - ancho, y: y - 8, size: 22, font: f.titular, color: C.azul, rotate: degrees(8) });
}

export interface Certificado { codigo: string; nombre: string; empresa_nombre: string; fecha: string; horas: number; version_curso: string; contenidos: string[] }

export async function pdfCertificado(c: Certificado): Promise<Uint8Array> {
  const { doc, f } = await abrir(`Certificado ${c.codigo}`);
  const p = doc.addPage([841.89, 595.28]);
  p.drawRectangle({ x: 0, y: 581, width: 841.89, height: 14.28, color: C.azul });
  p.drawRectangle({ x: 28, y: 22, width: 785.89, height: 538, borderColor: C.linea, borderWidth: 1 });
  const x = 64, ancho = 620;
  const t = (s: string, y: number, font: PDFFont, size: number, color = C.tinta) => p.drawText(limpio(s, font), { x, y, font, size, color });
  icono(p, x, 544, 38); p.drawText(MARCA, { x: x + 48, y: 516, font: f.titular, size: 26, color: C.tinta });
  t('Certificado de formación en alfabetización en IA', 478, f.negrita, 12, C.azul);
  let tam = 46; while (f.titular.widthOfTextAtSize(limpio(c.nombre, f.titular), tam) > ancho + 90 && tam > 22) tam -= 2;
  t(c.nombre, 418, f.titular, tam);
  let y = 386;
  for (const l of lineas(`${conPunto(c.empresa_nombre)} Ha completado ${num(Number(c.horas))} horas de formación en línea y ha superado la evaluación final el ${fechaLarga(c.fecha)}.`, f.texto, 14, ancho)) { t(l, y, f.texto, 14); y -= 22; }
  y -= 14; t('Contenidos', y, f.negrita, 10, C.grafito); y -= 18;
  c.contenidos.forEach((m, i) => { const l = lineas(`${i + 1}. ${m}`, f.texto, 10.5, 270); const col = i % 2, fila = Math.floor(i / 2);
    p.drawText(l[0] + (l.length > 1 ? '…' : ''), { x: x + col * 290, y: y - fila * 17, font: f.texto, size: 10.5, color: C.tinta }); });
  let pie = 92;
  for (const l of lineas(TEXTO_CERTIFICADO, f.texto, 9.5, 500)) { t(l, pie, f.texto, 9.5, C.grafito); pie -= 13; }
  t(`${c.codigo}  ·  Compruébalo en alfabetizacionenia.com/certificado/${c.codigo}`, 40, f.negrita, 10);
  sello(p, f, 728, 112, new Date(c.fecha).getFullYear());
  return doc.save();
}

export interface Constancia { nombre: string; empresa_nombre: string; curso: string; minutos: number; contenidos: string[] }

/** Constancia de un curso de herramientas: no es el certificado ni cuenta para él. */
export async function pdfConstancia(c: Constancia): Promise<Uint8Array> {
  const { doc, f } = await abrir(`Constancia · ${c.curso}`);
  const p = doc.addPage([841.89, 595.28]);
  p.drawRectangle({ x: 0, y: 581, width: 841.89, height: 14.28, color: C.azul });
  p.drawRectangle({ x: 28, y: 22, width: 785.89, height: 538, borderColor: C.linea, borderWidth: 1 });
  const x = 64, ancho = 700;
  const t = (s: string, y: number, font: PDFFont, size: number, color = C.tinta) => p.drawText(limpio(s, font), { x, y, font, size, color });
  icono(p, x, 544, 38); p.drawText(MARCA, { x: x + 48, y: 516, font: f.titular, size: 26, color: C.tinta });
  t('Constancia de finalización', 478, f.negrita, 12, C.azul);
  let tam = 46; while (f.titular.widthOfTextAtSize(limpio(c.nombre, f.titular), tam) > ancho && tam > 22) tam -= 2;
  t(c.nombre, 418, f.titular, tam);
  let y = 386;
  for (const l of lineas(`${conPunto(c.empresa_nombre)} Ha terminado el curso «${c.curso}» (${c.minutos} minutos en línea, con prácticas guiadas) el ${fechaLarga(new Date())}.`, f.texto, 14, ancho)) { t(l, y, f.texto, 14); y -= 22; }
  y -= 14; t('Contenidos', y, f.negrita, 10, C.grafito); y -= 18;
  c.contenidos.forEach((m, i) => { const col = i % 2, fila = Math.floor(i / 2); p.drawText(limpio(`${i + 1}. ${m}`, f.texto), { x: x + col * 330, y: y - fila * 17, font: f.texto, size: 10.5, color: C.tinta }); });
  let pie = 78;
  for (const l of lineas('Esta constancia acredita que se ha terminado un curso práctico sobre el uso de una herramienta. No es el certificado de alfabetización en IA ni lo sustituye.', f.texto, 9.5, 640)) { t(l, pie, f.texto, 9.5, C.grafito); pie -= 13; }
  return doc.save();
}

/** Documento A4 de varias páginas. */
async function documento(titulo: string, pie: string) {
  const { doc, f } = await abrir(titulo);
  const X = 64, ANCHO = 467, TOPE = 780, FONDO = 70;
  let p!: PDFPage, y = 0;
  const pagina = () => {
    p = doc.addPage([595.28, 841.89]);
    p.drawRectangle({ x: 0, y: 832, width: 595.28, height: 10, color: C.azul });
    icono(p, X, 823, 22); p.drawText(MARCA, { x: X + 29, y: 806, font: f.titular, size: 16, color: C.tinta }); y = TOPE - 20;
  };
  const hueco = (alto: number) => { if (y - alto < FONDO) pagina(); };
  const escribir = (s: string, o: { fuente?: PDFFont; tam?: number; color?: ReturnType<typeof rgb>; x?: number; despues?: number } = {}) => {
    const { fuente = f.texto, tam = 11, color = C.tinta, x = X, despues = 8 } = o;
    const grande = tam > 14, alto = tam * (grande ? 1.15 : 1.5);
    if (grande) y -= tam * 0.6; // baja la base para que las mayúsculas no pisen la línea anterior
    for (const l of lineas(s, fuente, tam, ANCHO - (x - X))) { hueco(alto); p.drawText(l, { x, y, font: fuente, size: tam, color }); y -= alto; }
    y -= despues;
  };
  pagina();
  return {
    f, escribir,
    h1: (s: string) => escribir(s, { fuente: f.titular, tam: 25, despues: 10 }),
    h2: (s: string) => { y -= 12; hueco(80); escribir(s, { fuente: f.titular, tam: 17, despues: 4 }); },
    nota: (s: string) => escribir(s, { fuente: f.negrita, tam: 9.5, color: C.azul, despues: 6 }),
    negrita: (s: string) => { hueco(44); escribir(s, { fuente: f.negrita, despues: 2 }); },
    punto: (s: string) => { hueco(16); p.drawText('–', { x: X, y, font: f.texto, size: 11, color: C.azul }); escribir(s, { x: X + 14, despues: 4 }); },
    regla: () => { hueco(14); p.drawLine({ start: { x: X, y: y + 4 }, end: { x: X + ANCHO, y: y + 4 }, thickness: 0.75, color: C.linea }); y -= 12; },
    salto: () => pagina(),
    /** Una casilla para marcar a mano, con su texto. */
    casilla: (s: string) => { hueco(18); p.drawRectangle({ x: X, y: y - 2, width: 10, height: 10, borderColor: C.grafito, borderWidth: 0.9 }); escribir(s, { x: X + 18, despues: 4 }); },
    /** Un campo para rellenar a mano: la etiqueta y tantas líneas en blanco como haga falta. */
    campo: (s: string, lineasEnBlanco = 1) => {
      hueco(30 + lineasEnBlanco * 24); escribir(s, { fuente: f.negrita, tam: 10, despues: 0 });
      for (let i = 0; i < lineasEnBlanco; i++) { y -= 18; p.drawLine({ start: { x: X, y }, end: { x: X + ANCHO, y }, thickness: 0.75, color: C.linea }); }
      y -= 10;
    },
    cerrar: () => {
      const pags = doc.getPages();
      pags.forEach((q, i) => q.drawText(limpio(`${pie} · ${i + 1} de ${pags.length}`, f.negrita), { x: X, y: 40, font: f.negrita, size: 8, color: C.grafito }));
      return doc.save();
    },
  };
}

export async function pdfInforme(r: Resultado): Promise<Uint8Array> {
  const d = await documento('Diagnóstico de uso de IA', `Alfabetización en IA · Diagnóstico · ${fechaLarga(new Date())}`);
  d.nota('Diagnóstico de uso de IA en tu empresa');
  d.h1(r.titular); d.escribir(r.resumen);
  if (r.faltas.length) { d.h2('Qué os falta, por orden'); r.faltas.forEach((x, i) => { d.negrita(`${i + 1}. ${x.titulo}`); d.escribir(x.porque, { despues: 0 }); d.escribir(`Qué hacer: ${x.hacer}`); }); }
  if (r.bien.length) { d.h2('Qué tenéis bien'); r.bien.forEach(d.punto); }
  d.h2('Qué dice la norma');
  d.escribir('El artículo 4 del Reglamento (UE) 2024/1689 obliga a las empresas que usan sistemas de IA a tomar medidas para apoyar la alfabetización en IA de su personal. No fija un nivel concreto ni exige un certificado. La Comisión Europea indica que basta un registro interno de lo que se ha hecho.');
  d.escribir('Este informe se calcula a partir de tus respuestas. Orienta, pero no es asesoramiento jurídico.', { color: C.grafito, tam: 9.5 });
  return d.cerrar();
}

export interface Miembro { email: string; nombre: string | null; itinerario: string; completados: number; invitado_en: string; certificado: { codigo: string; fecha: string; horas: number; contenidos: string[] } | null; nota: number | null }
export interface DatosDossier { razon_social: string; cif: string | null; sector: string | null; onboarding: Record<string, any>; equipo: Miembro[]; totalModulos: number }

export async function pdfDossier(e: DatosDossier): Promise<Uint8Array> {
  const hoy = new Date(), revision = new Date(hoy); revision.setFullYear(hoy.getFullYear() + 1);
  const o = e.onboarding, d = await documento('Dossier de alfabetización en IA', `${e.razon_social} · Dossier art. 4 · ${fechaLarga(hoy)}`);
  const datosPersonales = o.datos_personales === true;
  d.nota('Dossier interno · Artículo 4 del Reglamento (UE) 2024/1689');
  d.h1('Medidas de alfabetización en IA');
  d.escribir(`${e.cif ? `${e.razon_social} (${e.cif}).` : conPunto(e.razon_social)} Actividad: ${conPunto(e.sector ?? '')} Responsable: ${conPunto(o.responsable)} Fecha: ${fechaLarga(hoy)}. Próxima revisión: ${fechaLarga(revision)}.`);
  d.escribir('Este documento recoge las medidas que la empresa ha tomado para apoyar la alfabetización en IA de su personal. Es un registro interno: no es una certificación oficial ni un dictamen jurídico.', { color: C.grafito });

  d.h2('1. Registro de formación');
  const hechos = e.equipo.filter((m) => m.certificado);
  d.escribir(`${hechos.length} de ${e.equipo.length} personas han completado la formación y superado la evaluación.`);
  for (const m of e.equipo) {
    d.regla(); d.negrita(m.nombre ?? m.email);
    d.escribir(`Itinerario: ${ITINERARIOS[m.itinerario as Itinerario] ?? m.itinerario}. Alta: ${fechaLarga(m.invitado_en)}.`, { despues: 0 });
    d.escribir(m.certificado ? `Formación completada el ${fechaLarga(m.certificado.fecha)}: ${num(Number(m.certificado.horas))} horas, nota ${m.nota} sobre 100. Certificado ${m.certificado.codigo}.` : `En curso: ${m.completados} de ${e.totalModulos} módulos.`);
  }
  if (hechos.length) { d.h2('Contenidos impartidos'); new Set(hechos.flatMap((m) => m.certificado!.contenidos)).forEach(d.punto); }

  d.h2('2. Política de uso de la IA');
  d.escribir(`Esta política se aplica a todas las personas que trabajan en ${e.razon_social} o en su nombre. La persona de contacto para cualquier duda es ${o.responsable}.`);
  [
    `Herramientas. Solo se usan las del inventario de la sección 3. Para añadir otra se pide permiso a ${o.responsable}.`,
    'Cuentas. Se usan las cuentas de la empresa. No se conectan el correo ni los documentos del trabajo a cuentas personales.',
    datosPersonales
      ? 'Datos personales. Solo se tratan en las herramientas que el inventario señala para ello, con su contrato de encargo revisado y los datos mínimos. En las demás se anonimizan antes.'
      : 'Datos personales. No se introducen datos de clientes, empleados o proveedores en herramientas de IA. Si hace falta trabajar con un caso real, antes se anonimiza.',
    'Información confidencial. Contraseñas, claves, datos bancarios y documentos bajo confidencialidad no se introducen nunca.',
    'Revisión. Nada generado con IA sale de la empresa sin que una persona lo haya leído y comprobado. Quien lo envía responde de ello.',
    'Decisiones sobre personas. La IA no decide por sí sola sobre contratación, evaluación, despido ni acceso a un servicio. No se usa para deducir emociones en el trabajo, uso que prohíbe el artículo 5 del Reglamento (salvo motivos médicos o de seguridad).',
    'Transparencia. Las imágenes, audios o vídeos que imitan a personas, objetos o hechos reales se identifican como generados con IA.',
    'Errores e incidentes. Si se ha metido un dato que no debía o ha salido un error, se avisa el mismo día. Avisar pronto no se sanciona.',
  ].forEach(d.punto);

  d.h2('3. Inventario de herramientas de IA');
  for (const h of (o.herramientas ?? []) as { nombre: string; uso: string; datos: boolean }[]) { d.regla(); d.negrita(h.nombre); d.escribir(`Para qué: ${conPunto(h.uso)} Datos personales: ${h.datos ? 'sí' : 'no'}.`); }
  d.h2('4. Revisión');
  d.escribir(`La empresa revisará estas medidas, como tarde, el ${fechaLarga(revision)}, y antes si incorpora una herramienta nueva o cambia la norma.`);
  d.escribir(`Firma de ${o.responsable}: ______________________________`);
  return d.cerrar();
}

/** Kit de gerencia: cuatro piezas para poner el curso en marcha. Cada una empieza en su página. */
export async function pdfKit(e: { razon_social: string; onboarding: Record<string, any> }): Promise<Uint8Array> {
  const o = e.onboarding, quien = o.responsable ? String(o.responsable) : 'la persona responsable';
  const herramientas = ((o.herramientas ?? []) as { nombre: string; datos: boolean }[]);
  const d = await documento('Kit de gerencia', `${e.razon_social} · Kit de gerencia · ${fechaLarga(new Date())}`);

  d.nota('Kit de gerencia · Para quien pone el curso en marcha');
  d.h1('Cómo presentar el curso y que se haga');
  d.escribir(`Cuatro piezas: un guion, un plan de 30 días, un cartel y una hoja para aprobar herramientas. Salen con los datos de ${e.razon_social} que hay en el panel del aula: si los cambias, vuelve a descargar el kit.`);

  d.h2('1. Guion para presentarlo: una reunión de 10 minutos');
  d.negrita('Antes de la reunión');
  [
    'Invita a cada persona desde el panel del aula y elige su puesto: el módulo 2 cambia según el puesto.',
    'Decide cuándo se hace el curso. Lo mejor es en horario de trabajo, con un hueco fijo a la semana.',
    'Imprime el cartel de la pieza 3.',
  ].forEach(d.punto);
  d.negrita('En la reunión');
  [
    'Por qué (2 minutos). «Ya usamos la IA, o la vamos a usar. Queremos que todos sepamos lo básico para sacarle partido sin meter la pata. La norma europea pide a las empresas que formen a quien la usa, y así lo dejamos hecho.»',
    'Qué es (2 minutos). Ocho módulos de unos 25 minutos, con vídeos cortos y prácticas con vuestro propio trabajo. Al final, diez preguntas, con los intentos que hagan falta, y un certificado a nombre de cada persona.',
    'Cómo (2 minutos). Llega un correo con el enlace. Cuándo se hace y el plazo: 30 días desde hoy.',
    '«Qué veo yo» (1 minuto). «Veo quién ha terminado cada módulo y quién tiene el certificado. No veo lo que escribís en las prácticas.»',
    `Las normas (2 minutos). Reparte el cartel y para en tres: nada de datos de personas, todo se revisa antes de enviarlo y, si alguien mete la pata, se avisa el mismo día sin castigo.`,
    `Dudas (1 minuto). Las resuelve ${quien}.`,
  ].forEach(d.punto);
  d.negrita('Frases que mejor no decir');
  [
    '«Es obligatorio y nos pueden multar.» Asusta y no ayuda a aprender.',
    '«Con esto tenemos el certificado oficial.» No existe ningún certificado oficial de esto.',
    '«La IA lo hace todo» u «os va a quitar el trabajo». No es verdad y cierra la conversación.',
  ].forEach(d.punto);

  d.salto();
  d.h2('2. Plan de 30 días');
  d.escribir('Dos módulos por semana: unos 50 minutos de cada persona. Lo de gerencia son unos 15 minutos a la semana.');
  const semanas: [string, string[]][] = [
    ['Semana 1 · Arrancar', ['Reunión de presentación con el guion.', 'Cada persona entra y hace los módulos 1 y 2.', 'Cartel colgado donde se vea.', 'Gerencia: rellenar en el panel la persona responsable y las herramientas que ya usáis.']],
    ['Semana 2 · Errores y datos', ['Módulos 3 y 4.', 'Cada persona prueba una petición de la biblioteca de su puesto con un trabajo real, sin datos de nadie.', 'Gerencia: mirar el panel y escribir a quien no ha empezado. Sin reproches: pregunta qué le falta.']],
    ['Semana 3 · Normas y propiedad', ['Módulos 5, 6 y 7.', 'Quince minutos en equipo: una petición que haya funcionado y otra que no. Qué se ha comprobado en cada una.', 'Gerencia: decidir sobre las herramientas que hayan pedido, con la hoja de la pieza 4.']],
    ['Semana 4 · Cerrar', ['Módulo 8 y evaluación final.', 'Gerencia: descargar el dossier con los certificados, firmarlo y guardarlo.', 'Reunión de cierre de 15 minutos: qué tarea hacemos con IA desde ahora, quién la revisa y qué no hacemos.', 'Apuntar en el calendario la revisión anual de la política.']],
  ];
  for (const [t, xs] of semanas) { d.regla(); d.negrita(t); xs.forEach(d.casilla); }
  d.regla(); d.negrita('Después del día 30');
  ['Quien entre nuevo hace el curso en su primera semana y lee el cartel el primer día.', 'Si alguien pide una herramienta nueva, se usa la hoja de la pieza 4 antes de empezar.', 'Una vez al año, o antes si cambia algo, se revisan la política y el inventario.'].forEach(d.punto);

  d.salto();
  d.nota(`3. Cartel para imprimir y colgar · ${e.razon_social}`);
  d.h1('Así usamos la IA aquí');
  const datos = o.datos_personales === true;
  const normas = [
    `Solo herramientas aprobadas${herramientas.length ? `: ${herramientas.map((h) => h.nombre).join(', ')}` : ''}. ¿Necesitas otra? Pídela antes de usarla.`,
    'Con la cuenta de la empresa, nunca con la personal.',
    datos ? 'Datos de personas, solo en las herramientas aprobadas para ello y los mínimos. En las demás, nunca.' : 'Nada de datos de personas: ni clientes, ni compañeros, ni proveedores.',
    'Nunca contraseñas, datos del banco ni documentos confidenciales.',
    'Lo que sale, se lee y se comprueba antes de enviarlo. Quien lo envía responde.',
    'La IA no decide sobre personas: ni contratar, ni evaluar, ni despedir.',
    'Si una imagen, una voz o un vídeo parecen reales, se dice que son de IA.',
    '¿Has metido algo que no debías o ha salido un error? Avísalo hoy. Avisar pronto no se castiga.',
  ];
  normas.forEach((n, i) => { d.regla(); d.escribir(`${i + 1}. ${n}`, { fuente: d.f.negrita, tam: 14, despues: 8 }); });
  d.regla(); d.escribir(`Dudas: ${quien}.`, { fuente: d.f.titular, tam: 16 });

  d.salto();
  d.h2('4. Hoja para aprobar una herramienta nueva');
  d.escribir('Se rellena antes de usarla. La parte de arriba, quien la pide; la de abajo, gerencia. Si se aprueba, añádela en el panel del aula para que salga en el inventario del dossier.', { color: C.grafito });
  d.negrita('La pide');
  d.campo('Quién la pide (puesto) y fecha');
  d.campo('Nombre de la herramienta y su web');
  d.campo('Para qué tarea, en una frase');
  d.campo('¿Gratis o de pago? ¿Cuánto cuesta?');
  d.negrita('¿Qué se meterá en ella?');
  ['Nada de personas ni de clientes', 'Datos de personas (cuáles):', 'Documentos internos o confidenciales'].forEach(d.casilla);
  d.negrita('Lo comprueba gerencia');
  [
    '¿Hay cuenta de empresa, y no solo personal?',
    '¿Usa lo que escribimos para entrenarse? ¿Se puede desactivar?',
    '¿Dónde guarda los datos y se pueden borrar?',
    'Si van datos de personas: ¿firma un contrato de encargo del tratamiento?',
    '¿Sirve para decidir sobre personas (contratar, evaluar, despedir)? Si es así, no se aprueba sin consultarlo antes con vuestra asesoría.',
  ].forEach(d.casilla);
  d.negrita('Decisión');
  ['Aprobada', 'Aprobada con condiciones', 'No aprobada'].forEach(d.casilla);
  d.campo('Condiciones o motivo');
  d.campo(o.responsable ? `Firma y fecha (${quien})` : 'Firma de la persona responsable y fecha');
  return d.cerrar();
}
