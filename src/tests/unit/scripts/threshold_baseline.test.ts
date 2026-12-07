import { test } from 'node:test';
import assert from 'node:assert/strict';
import { raisedThresholds, thresholdsIn } from '../../../../scripts/checks/thresholds/threshold_baseline';

const committed = "export const maxFanOut = 14;\nexport const maxProductionLines = 150;\nconst other = 3;\n";

test('thresholds are the exported numeric constants', () => {
  assert.deepEqual(thresholdsIn(committed), new Map([['maxFanOut', 14], ['maxProductionLines', 150]]));
  assert.deepEqual(thresholdsIn('export const maxComplexity = 1_000;'), new Map([['maxComplexity', 1000]]));
});

test('a threshold may go down or stay, never up or away', () => {
  assert.deepEqual(raisedThresholds(committed, committed.replace('14', '12')), []);
  assert.deepEqual(raisedThresholds(committed, committed.replace('150', '151')), ['maxProductionLines: 150 -> 151']);
  assert.deepEqual(raisedThresholds(committed, 'export const maxProductionLines = 150;\n'), ['maxFanOut: removed']);
  assert.deepEqual(raisedThresholds(null, committed), []);
});
