import { test } from 'node:test';
import assert from 'node:assert/strict';
import { direccionLimpia } from '../src/lib/cliente/cookies.js';
test('a Google solo llega la dirección con los parámetros de campaña', () => {
  assert.equal(direccionLimpia('https://x.com/gracias?session_id=cs_1&utm_source=li#token=abc'), 'https://x.com/gracias?utm_source=li');
  assert.equal(direccionLimpia('https://x.com/diagnostico?plantilla=10'), 'https://x.com/diagnostico');
});
