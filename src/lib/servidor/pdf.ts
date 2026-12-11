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
