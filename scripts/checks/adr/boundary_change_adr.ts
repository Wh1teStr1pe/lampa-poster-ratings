import { writes, type FileChange } from '../change_set';

const dependencyRules = '.dependency-cruiser.cjs';
const decisionRecord = /^docs\/adr\/\d{4}-[^/]+\.md$/;

// A change to the architectural boundaries comes with the ADR that records it (AGENTS.md): an ADR
// the change adds or edits, not one it deletes. Returns why the changes break the rule, or null.
export function boundaryChangeWithoutAdr(changes: readonly FileChange[]): string | null {
  if (!changes.some(change => change.path === dependencyRules || change.previous === dependencyRules)) return null;
  if (changes.some(change => writes(change) && decisionRecord.test(change.path))) return null;
  return dependencyRules + ' changes the boundaries; add the ADR that records the change in the same commit';
}
