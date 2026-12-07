const dependencyRules = '.dependency-cruiser.cjs';
const decisionRecord = /^docs\/adr\/\d{4}-[^/]+\.md$/;

// A change to the architectural boundaries comes with the ADR that records it (AGENTS.md).
// Returns why the staged paths break the rule, or null.
export function boundaryChangeWithoutAdr(stagedPaths: readonly string[]): string | null {
  if (!stagedPaths.includes(dependencyRules)) return null;
  if (stagedPaths.some(path => decisionRecord.test(path))) return null;
  return dependencyRules + ' changes the boundaries; add or update the ADR that records the change in the same commit';
}
