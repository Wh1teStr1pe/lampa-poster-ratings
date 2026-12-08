import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cyrillicPaths, cyrillicPositions, englishProblems } from '../../../../scripts/checks/english/cyrillic_text';

test('Cyrillic letters are reported by line and column, other scripts and symbols are not', () => {
  assert.deepEqual(cyrillicPositions('English only\n\u0421\u043C\u043E\u0442\u0440\u044E this\nok — ✓ é'), [{ line: 2, column: 1 }]);
  assert.deepEqual(cyrillicPositions('a\nb \u0401\n'), [{ line: 2, column: 3 }]);
});

test('letters of the extended Cyrillic blocks count too', () => {
  for (const letter of ['\u1C80', '\u1D2B', '\u1D78', '\uFE2E', '\u{1E030}', '\u{1E08F}']) assert.deepEqual(cyrillicPositions('x' + letter), [{ line: 1, column: 2 }], letter);
});

test('a path with Cyrillic in any directory or file name is reported', () => {
  assert.deepEqual(cyrillicPaths(['docs/readme.md', 'docs/\u0440\u0443\u0441/readme.md', 'docs/\u0441\u043A\u0440\u0438\u043D.png', 'img/\u{1E030}']),
    ['docs/\u0440\u0443\u0441/readme.md', 'docs/\u0441\u043A\u0440\u0438\u043D.png', 'img/\u{1E030}']);
});

test('a file that is not UTF-8 is reported once, and a UTF-8 file by each line with Cyrillic', () => {
  assert.deepEqual(englishProblems('a.bin', new Uint8Array([0x66, 0xff, 0x0a])), ['a.bin: not UTF-8']);
  assert.deepEqual(englishProblems('a.md', new TextEncoder().encode('fine\nx \u0434\n')), ['a.md:2:3']);
  assert.deepEqual(englishProblems('a.md', new TextEncoder().encode('fine\n')), []);
});
