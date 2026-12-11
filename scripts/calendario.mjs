#!/usr/bin/env node
/** Calendario del blog: `npm run calendario` escribe docs/CALENDARIO-BLOG.md para leerlo de un vistazo.
 *  Con `-- --desde AAAA-MM-DD` mueve antes los artículos pendientes a partir de ese día, uno por día y en el mismo orden. */
import { readFileSync, writeFileSync } from 'node:fs';
const ruta = new URL('./calendario.json', import.meta.url), c = JSON.parse(readFileSync(ruta, 'utf8'));
const i = process.argv.indexOf('--desde');
if (i > 0) {
  const d = new Date(`${process.argv[i + 1]}T00:00:00Z`);
  if (Number.isNaN(+d)) { console.error('Fecha no válida. Formato: --desde 2027-01-15'); process.exit(1); }
  const ocupados = new Set(c.articulos.filter((a) => a.publicado).map((a) => a.fecha));
  for (const a of c.articulos.filter((x) => !x.publicado).sort((x, y) => x.fecha.localeCompare(y.fecha))) {
    while (ocupados.has(d.toISOString().slice(0, 10))) d.setUTCDate(d.getUTCDate() + 1);
    a.fecha = d.toISOString().slice(0, 10); d.setUTCDate(d.getUTCDate() + 1);
  }
  writeFileSync(ruta, `${JSON.stringify(c, null, 1)}\n`);
  console.log('Fechas movidas. Revisa los artículos ligados a un día concreto (lo dice su nota_editorial).');
}
const arts = [...c.articulos].sort((a, b) => a.fecha.localeCompare(b.fecha)), n = (v) => (v === null ? '–' : v.toLocaleString('es-ES', { useGrouping: 'always' }));
const f = (s, o) => new Intl.DateTimeFormat('es-ES', { timeZone: 'UTC', ...o }).format(new Date(`${s}T00:00:00Z`));
let md = `# Calendario del blog\n\nLo genera \`npm run calendario\` a partir de \`scripts/calendario.json\`: no se edita a mano.\n\n${arts.length} artículos, del ${f(arts[0].fecha, { dateStyle: 'long' })} al ${f(arts.at(-1).fecha, { dateStyle: 'long' })}. Búsquedas al mes y dificultad (0 a 100): Ahrefs, España. «–» significa que Ahrefs no da el dato.\n`;
let mes = '';
for (const a of arts) {
  const m = f(a.fecha, { month: 'long', year: 'numeric' });
  if (m !== mes) { mes = m; md += `\n## ${m[0].toUpperCase()}${m.slice(1)}\n\n| Día | Artículo | Búsqueda | Al mes | Dif. | Tema |\n|---|---|---|---:|---:|---|\n`; }
  md += `| ${f(a.fecha, { weekday: 'short', day: 'numeric' })} | ${a.publicado ? '✓ ' : ''}${a.titulo} | ${a.keyword} | ${n(a.volumen)} | ${n(a.kd)} | ${a.silo} |\n`;
}
md += `\n## En reserva\n\n| Búsqueda | Al mes | Dif. | Nota |\n|---|---:|---:|---|\n${c.config.reserva.map((r) => `| ${r.keyword} | ${n(r.volumen)} | ${n(r.kd)} | ${r.motivo} |`).join('\n')}\n`;
writeFileSync(new URL('../docs/CALENDARIO-BLOG.md', import.meta.url), md);
console.log(`✓ docs/CALENDARIO-BLOG.md: ${arts.length} artículos, ${arts.filter((a) => !a.publicado).length} pendientes, hasta el ${arts.at(-1).fecha}`);
