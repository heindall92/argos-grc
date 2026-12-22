'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { claves, delCodigo } = require('./claves-i18n.js');
const EN = require('../app/src/i18n/en.js');
const huecos = (s) => (s.match(/\{\d\}/g) || []).sort().join();

test('cada texto de la interfaz tiene su traducción y no sobra ninguna', () => {
  const usadas = claves();
  assert.ok(usadas.size > 700, `solo se han encontrado ${usadas.size} claves: el extractor no está leyendo las fuentes`);
  assert.deepEqual([...usadas].filter((k) => !Object.hasOwn(EN, k)), [], 'sin traducir');
  assert.deepEqual(Object.keys(EN).filter((k) => !usadas.has(k)), [], 'ya no se usan');
});
test('las traducciones conservan los huecos y los espacios de los extremos', () => {
  for (const [es, en] of Object.entries(EN)) {
    assert.equal(huecos(en), huecos(es), es);
    assert.equal(/^\s/.test(en), /^\s/.test(es), es); assert.equal(/\s$/.test(en), /\s$/.test(es), es);
    assert.ok(!/[<>]/.test(en), 'sin HTML: ' + es);
  }
});
test('el extractor entiende plantillas anidadas, escapes y plurales', () => {
  assert.deepEqual(delCodigo("T`a ${x ? T('b') : '}'} c`; T('d\\'e'); plural(f(1), 'uno', 'dos')"), ['a {0} c', 'b', "d'e", 'uno', 'dos']);
});
