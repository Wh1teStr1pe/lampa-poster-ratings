import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cyrillicPositions } from '../../../../scripts/checks/english/cyrillic_text';

test('Cyrillic letters are reported by line and column, other scripts and symbols are not', () => {
  assert.deepEqual(cyrillicPositions('English only\n\u0421\u043C\u043E\u0442\u0440\u044E this\nok \u2014 \u2713 \u00E9'), [{ line: 2, column: 1 }]);
  assert.deepEqual(cyrillicPositions('a\nb \u0401\n'), [{ line: 2, column: 3 }]);
});
