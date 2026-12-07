import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cyrillicPositions } from '../../../../scripts/checks/english/cyrillic_text';

test('Cyrillic letters are reported by line and column, other scripts and symbols are not', () => {
  assert.deepEqual(cyrillicPositions('English only\n\u0421\u043C\u043E\u0442\u0440\u044E this\nok — ✓ é'), [{ line: 2, column: 1 }]);
  assert.deepEqual(cyrillicPositions('a\nb \u0401\n'), [{ line: 2, column: 3 }]);
});

test('letters of the extended Cyrillic blocks count too', () => {
  for (const letter of ['\u1C80', '\u1D2B', '\u1D78', '\uFE2E']) assert.deepEqual(cyrillicPositions('x' + letter), [{ line: 1, column: 2 }], letter);
});
