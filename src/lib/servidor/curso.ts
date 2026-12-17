import { randomInt } from 'node:crypto';
import { BANCO, CURSOS, MODULOS, type Practica, type Pregunta, type VersionModulo } from '../../generado/curso.js';
import { EVALUACION } from '../../consts.js';

const version = (m: (typeof MODULOS)[number], it: string): VersionModulo => m.versiones[it] ?? m.versiones.general;
export const TOTAL_MODULOS = MODULOS.length;

export const indicePara = (it: string) => MODULOS.map((m, i) => ({ slug: m.slug, numero: String(i + 1).padStart(2, '0'), titulo: version(m, it).titulo, duracion_min: version(m, it).duracion_min }));
/** Un módulo del curso principal (en la versión del puesto) o de un curso de herramientas (igual para todos). */
export const moduloPara = (slug: string, it: string) => {
  const m = MODULOS.find((x) => x.slug === slug);
  if (m) return { slug, ...version(m, it) };
  for (const c of CURSOS) { const x = c.modulos.find((y) => y.slug === slug); if (x) return { ...x, curso: c.id }; }
};
/** Cursos de herramientas: en todos los planes, fuera del certificado. */
export const indiceCursos = () => CURSOS.map(({ modulos, publicado: _, ...c }) => ({ ...c, modulos: modulos.map((m, i) => ({ slug: m.slug, numero: String(i + 1).padStart(2, '0'), titulo: m.titulo, duracion_min: m.duracion_min })) }));
export const cursoDeModulo = (slug: string) => CURSOS.find((c) => c.modulos.some((m) => m.slug === slug))?.id ?? 'alfabetizacion';
export const cursoPorId = (id: string) => CURSOS.find((c) => c.id === id);
export const cursoTerminado = (id: string, completados: string[]) => { const c = cursoPorId(id); return !!c && c.modulos.every((m) => completados.includes(m.slug)); };
export const practicasPara = (slug: string, it: string): Practica[] => moduloPara(slug, it)?.practicas ?? [];
export type Guardadas = Record<string, { respuestas: Record<string, unknown>; enviada: boolean }>;
/** La solución y las respuestas correctas no salen del servidor hasta que la persona ha enviado lo suyo. */
export const practicaParaAlumno = (p: Practica, g?: Guardadas[string]) => ({
  ...p, respuestas: g?.respuestas ?? {}, enviada: !!g?.enviada, solucion: g?.enviada ? p.solucion : undefined,
  pasos: p.pasos.map(({ correcta, porque, ...s }) => (g?.enviada ? { ...s, correcta, porque } : s)),
});
export const haTerminado = (completados: string[]) => MODULOS.length > 0 && MODULOS.every((m) => completados.includes(m.slug));

function barajar<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = randomInt(i + 1); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}
export interface PreguntaServida { id: string; orden: number[] }

/** Al menos una pregunta por módulo y ninguna del intento anterior. */
export function elegirPreguntas(anteriores: string[]): PreguntaServida[] {
  const libres = barajar(BANCO.filter((p) => !anteriores.includes(p.id)));
  const una = MODULOS.map((m) => libres.find((p) => p.modulo === m.slug)).filter((p): p is Pregunta => !!p);
  const resto = libres.filter((p) => !una.includes(p));
  return barajar([...una, ...resto].slice(0, EVALUACION.preguntas)).map((p) => ({ id: p.id, orden: barajar([0, 1, 2, 3]) }));
}
const pregunta = (id: string) => BANCO.find((p) => p.id === id);
export const paraAlumno = (s: PreguntaServida[]) => s.map(({ id, orden }) => { const p = pregunta(id)!; return { id, pregunta: p.pregunta, opciones: orden.map((i) => p.opciones[i]) }; });

export function corregir(servidas: PreguntaServida[], respuestas: Record<string, number>) {
  const detalle = servidas.map(({ id, orden }) => {
    const p = pregunta(id);
    const elegida = respuestas[id];
    const acierto = !!p && elegida !== undefined && orden[elegida] === p.correcta;
    return { id, acierto, modulo: p?.modulo, porque: p?.porque ?? '' };
  });
  const nota = Math.round((detalle.filter((d) => d.acierto).length / servidas.length) * 100);
  return { nota, aprobado: nota >= EVALUACION.notaMinima, detalle };
}

const ALFABETO = '23456789ABCDEFGHJKMNPQRSTVWXYZ'; // sin caracteres que se confunden al leerlos
export const nuevoCodigo = () => { const t = Array.from({ length: 10 }, () => ALFABETO[randomInt(ALFABETO.length)]).join(''); return `ALF-${t.slice(0, 5)}-${t.slice(5)}`; };
export const MODULOS_TITULOS = (it: string) => MODULOS.map((m) => version(m, it).titulo);
