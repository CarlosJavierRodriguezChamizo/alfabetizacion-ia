import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const { config, articulos } = JSON.parse(readFileSync(new URL('../scripts/calendario.json', import.meta.url), 'utf8')) as { config: { silos: Record<string, string> }; articulos: { id: number; fecha: string; slug: string; keyword: string; silo: string; silo_code: string; cta: string; secundarias: { keyword: string }[] }[] };
const repetidos = (xs: (string | number)[]) => xs.filter((x, i) => xs.indexOf(x) !== i);

test('calendario: un artículo por día, sin slugs, identificadores ni búsquedas repetidas', () => {
  assert.deepEqual(repetidos(articulos.map((a) => a.fecha)), []);
  assert.deepEqual(repetidos(articulos.map((a) => a.slug)), []);
  assert.deepEqual(repetidos(articulos.map((a) => a.id)), []);
  assert.deepEqual(repetidos(articulos.flatMap((a) => [a.keyword, ...a.secundarias.map((s) => s.keyword)])), []);
  for (const a of articulos) {
    assert.equal(a.silo, config.silos[a.silo_code], a.slug);
    assert.match(a.slug, /^[a-z0-9-]+$/);
    assert.ok(['diagnostico', 'precios', 'plantilla', 'partners'].includes(a.cta), a.slug);
  }
});
