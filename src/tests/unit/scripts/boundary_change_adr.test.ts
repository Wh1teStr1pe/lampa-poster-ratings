import { test } from 'node:test';
import assert from 'node:assert/strict';
import { boundaryChangeWithoutAdr } from '../../../../scripts/checks/adr/boundary_change_adr';

const modified = (path: string) => ({ status: 'M', path });

test('a change to the dependency rules needs an ADR in the same commit', () => {
  assert.match(boundaryChangeWithoutAdr([modified('.dependency-cruiser.cjs'), modified('src/x.ts')]) ?? '', /ADR/);
  assert.equal(boundaryChangeWithoutAdr([modified('.dependency-cruiser.cjs'), { status: 'A', path: 'docs/adr/0028-new-boundary.md' }]), null);
  assert.equal(boundaryChangeWithoutAdr([modified('src/x.ts'), modified('docs/adr/README.md')]), null);
  assert.match(boundaryChangeWithoutAdr([modified('.dependency-cruiser.cjs'), modified('docs/adr/README.md')]) ?? '', /ADR/);
});

test('deleting an ADR does not record a boundary change', () => {
  assert.match(boundaryChangeWithoutAdr([modified('.dependency-cruiser.cjs'), { status: 'D', path: 'docs/adr/0028-old.md' }]) ?? '', /ADR/);
  assert.match(boundaryChangeWithoutAdr([{ status: 'D', path: '.dependency-cruiser.cjs' }]) ?? '', /ADR/);
});
