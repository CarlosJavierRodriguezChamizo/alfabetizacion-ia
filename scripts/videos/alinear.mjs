/** Saca los tiempos de una locución larga a partir de su guion y de los silencios del audio.
 *  Cada frase acaba en un silencio; las comas, a veces. Se elige el reparto en el que el ritmo de lectura es más regular. */
import { execFileSync } from 'node:child_process';
const HZ = 16000, PASO = 160; // 10 ms

export function silencios(archivo) {
  const b = execFileSync('ffmpeg', ['-v', 'error', '-i', archivo, '-ac', '1', '-ar', String(HZ), '-f', 's16le', '-'], { maxBuffer: 1e9 });
  const x = new Int16Array(b.buffer, b.byteOffset, b.length >> 1), db = [];
  for (let i = 0; i + PASO <= x.length; i += PASO) { let e = 0; for (let j = i; j < i + PASO; j++) e += x[j] ** 2; db.push(10 * Math.log10(e / PASO / 32768 ** 2 + 1e-10)); }
  const s = []; let a = null;
  db.forEach((v, i) => { if (v < -40) a ??= i; else { if (a !== null && i - a >= 7) s.push([a / 100, i / 100]); a = null; } });
  return { dur: x.length / HZ, sil: s.filter(([p]) => p > 0.2) };
}

export function alinear(archivo, textos) {
  const { dur, sil } = silencios(archivo), trozos = [];
  textos.forEach((t, k) => { const frases = t.match(/[^.?!…]+[.?!…»]+/g).map((f) => f.trim());
    frases.forEach((f, j) => { const c = f.split(/(?<=[,:;])\s/); c.forEach((x, n) => trozos.push({ t: x, n: x.replace(/[^\p{L}\p{N}]/gu, '').length + 1.5, tramo: k, fin: n === c.length - 1 ? (j === frases.length - 1 ? 2 : 1) : 0 })); }); });
  const N = trozos.length, letras = trozos.reduce((a, x) => a + x.n, 0), hablado = dur - sil.reduce((a, [p, q]) => a + q - p, 0), r = letras / hablado;
  const puntos = [[0, 0], ...sil.filter(([, q]) => q < dur - 0.2), [dur, dur]], M = puntos.length;
  const ac = [0]; for (const x of trozos) ac.push(ac.at(-1) + x.n);
  const mudo = [0]; for (const [p, q] of puntos) mudo.push(mudo.at(-1) + q - p);
  const coste = Array.from({ length: N + 1 }, () => new Float64Array(M).fill(Infinity)), de = Array.from({ length: N + 1 }, () => Array(M)); coste[0][0] = 0;
  for (let i = 1; i <= N; i++) for (let m = 1; m < M; m++) {
    if ((i === N) !== (m === M - 1)) continue;
    const largo = puntos[m][1] - puntos[m][0], f = trozos[i - 1].fin, propio = i === N ? 0 : f === 2 ? 9 * Math.max(0, 0.45 - largo) : f === 1 ? 7 * Math.max(0, 0.35 - largo) : 1.5 * Math.max(0, 0.15 - largo);
    for (let h = i - 1; h >= 0; h--) {
      if (h < i - 1 && trozos[h].fin) break; // una frase no se salta
      for (let l = 0; l < m; l++) { if (coste[h][l] === Infinity) continue;
        const d = puntos[m][0] - puntos[l][1], habla = d - (mudo[m] - mudo[l + 1]); if (habla <= 0.05) continue;
        const e = Math.log(habla / ((ac[i] - ac[h]) / r)), salto = puntos.slice(l + 1, m).reduce((a, [p, q]) => a + 2.5 * Math.max(0, q - p - 0.3), 0);
        const c = coste[h][l] + e * e * 6 * Math.sqrt(ac[i] - ac[h]) / 3 + propio + salto + (i - h - 1) * 0.08;
        if (c < coste[i][m]) { coste[i][m] = c; de[i][m] = [h, l]; } } } }
  const marca = new Map(); let i = N, m = M - 1; if (coste[N][m] === Infinity) throw new Error(`${archivo}: el guion no encaja con el audio`);
  while (i) { marca.set(i, m); [i, m] = de[i][m]; } marca.set(0, 0);
  // Inicio de cada trozo: si su coma no tiene silencio, en proporción a las letras
  const claves = [...marca.keys()].sort((a, b) => a - b), inicio = [], final = [];
  for (let k = 1; k < claves.length; k++) { const [h, j] = [claves[k - 1], claves[k]], a = puntos[marca.get(h)][1], b = puntos[marca.get(j)][0];
    for (let n = h; n < j; n++) { inicio[n] = a + (b - a) * (ac[n] - ac[h]) / (ac[j] - ac[h]); final[n] = a + (b - a) * (ac[n + 1] - ac[h]) / (ac[j] - ac[h]); } }
  const raros = [];
  const tramos = textos.map((_, k) => { const suyos = trozos.map((x, n) => [x, n]).filter(([x]) => x.tramo === k), [p, u] = [suyos[0][1], suyos.at(-1)[1]];
    const ini = p ? (final[p - 1] + inicio[p]) / 2 : 0, fin = u < N - 1 ? (final[u] + inicio[u + 1]) / 2 : dur, pausas = [], subs = []; let linea = '', t0 = 0, desde = p;
    for (const [x, n] of suyos) { if (!linea) { t0 = inicio[n] - ini; }
      linea += (linea ? ' ' : '') + x.t; const sig = trozos[n + 1];
      if (x.fin && n < u) pausas.push([final[n] - ini, inicio[n + 1] - ini]);
      if (x.fin) { const v = (final[n] - inicio[desde]), l = ac[n + 1] - ac[desde]; if (l / v < 9 || l / v > 21) raros.push(`${(l / v).toFixed(0)} letras/s: ${trozos.slice(desde, n + 1).map((y) => y.t).join(' ')}`); desde = n + 1; }
      if (n === u || x.fin && (linea.length > 25 || linea.length + sig.t.length > 75) || linea.length + sig.t.length > 80) { subs.push([Math.max(0, t0), linea]); linea = ''; } }
    return { ini, fin, pausas, subs, frase: (q) => { const n = suyos.find(([x]) => x.t.includes(q)); if (!n) throw new Error(`«${q}» no está en el tramo ${k + 1}`); return inicio[n[1]] - ini; } }; });
  return { tramos, raros, coste: coste[N][M - 1] };
}
