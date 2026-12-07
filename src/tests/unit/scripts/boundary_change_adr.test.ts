import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boundaryChangeWithoutAdr } from '../../../../scripts/checks/adr/boundary_change_adr';

test('a change to the dependency rules needs an ADR in the same commit', () => {
  assert.match(boundaryChangeWithoutAdr(['.dependency-cruiser.cjs', 'src/x.ts']) ?? '', /ADR/);
  assert.equal(boundaryChangeWithoutAdr(['.dependency-cruiser.cjs', 'docs/adr/0028-new-boundary.md']), null);
  assert.equal(boundaryChangeWithoutAdr(['src/x.ts', 'docs/adr/README.md']), null);
  assert.match(boundaryChangeWithoutAdr(['.dependency-cruiser.cjs', 'docs/adr/README.md']) ?? '', /ADR/);
});
