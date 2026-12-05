import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const floors = JSON.parse(await readFile(new URL('../src/data/tag-units.json', import.meta.url), 'utf8'));
const units = floors.flatMap((floor) => floor.units.filter(Boolean).map((unit, index) => ({ floor: floor.floor, unit, index })));

test('catálogo TAG preserva o total oficial de 169 unidades', () => {
  assert.equal(units.length, 169);
});

test('enquadramentos oficiais somam 128 HIS, 24 permuta e 17 NR', () => {
  const counts = units.reduce((result, { unit }) => {
    result[unit.category] = (result[unit.category] || 0) + 1;
    return result;
  }, {});
  assert.equal(counts.h, 128);
  assert.equal(counts.p, 24);
  assert.equal((counts.n || 0) + (counts.g || 0), 17);
});

test('unidade do 2º pavimento, final 08, segue a tabela oficial HIS-2', () => {
  const floor = floors.find(({ floor }) => floor === '2º');
  assert.equal(floor.units[7].area, 38.26);
  assert.equal(floor.units[7].category, 'h');
});
