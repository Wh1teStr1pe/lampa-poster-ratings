import { writes, writtenAdrLines, type ChangeSet } from '../change_set';

const dependencyRules = '.dependency-cruiser.cjs';
const decisionRecord = /^docs\/adr\/\d{4}-[^/]+\.md$/;
// An ADR about the boundaries names the tool or the rules it changes.
const aboutImportRules = /dependency-cruiser|import rules?\b/i;

// A change to the architectural boundaries comes with the ADR that records it (AGENTS.md): an ADR
// the change adds or edits, not one it deletes, that names the import rules. Returns why the change
// breaks the rule, or null.
export function boundaryChangeWithoutAdr(set: ChangeSet): string | null {
  const changes = set.changes('.');
  if (!changes.some(change => change.path === dependencyRules || change.previous === dependencyRules)) return null;
  const records = changes.filter(change => writes(change) && decisionRecord.test(change.path));
  if (records.some(change => aboutImportRules.test(writtenAdrLines(set, change.path)))) return null;
  return dependencyRules + ' changes the boundaries; add or edit, in the same commit, the ADR that records the change and names the import rules or dependency-cruiser';
}
