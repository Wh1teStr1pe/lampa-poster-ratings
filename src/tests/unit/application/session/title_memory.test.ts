import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createTitleMemory } from '../../../../application/session/title_memory';
import { RatedTitle } from '../../../../domain/entities/rated_title';

const title = (id: string) => RatedTitle.unseen({ type: 'movie', id });

test('memory forgets the least recently stored title beyond its capacity', () => {
  const memory = createTitleMemory(2);
  memory.put('a', title('1'));
  memory.put('b', title('2'));
  memory.put('a', title('1'));
  memory.put('c', title('3'));
  assert.deepEqual(['a', 'b', 'c'].map(id => memory.get(id) !== undefined), [true, false, true]);
});

test('a held title stays beyond the capacity until every hold is released', () => {
  const memory = createTitleMemory(1);
  memory.put('a', title('1'));
  const first = memory.hold('a');
  const second = memory.hold('a');
  memory.put('b', title('2'));
  assert.ok(memory.get('a'));
  first();
  first();
  memory.put('c', title('3'));
  assert.ok(memory.get('a'));
  second();
  assert.equal(memory.get('a'), undefined);
});
