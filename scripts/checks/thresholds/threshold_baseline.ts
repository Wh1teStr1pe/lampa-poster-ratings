import type { ChangeSet } from '../change_set';

const thresholdsPath = 'src/tests/support/architecture_thresholds.ts';

// The architecture thresholds: exported numeric constants of the thresholds module.
export function thresholdsIn(text: string): Map<string, number> {
  return new Map([...text.matchAll(/^export const (\w+) = ([\d_]+);/gm)]
    .map(match => [match[1] ?? '', Number((match[2] ?? '').replace(/_/g, ''))]));
}

// A threshold is a baseline: it may only go down. Returns each raised or removed threshold.
export function raisedThresholds(committed: string | null, staged: string): string[] {
  if (committed === null) return [];
  const next = thresholdsIn(staged);
  return [...thresholdsIn(committed)].flatMap(([name, value]) => {
    const now = next.get(name);
    if (now === undefined) return [name + ': removed'];
    return now > value ? [name + ': ' + value + ' -> ' + now] : [];
  });
}

// The thresholds a change raises or removes. Deleting or renaming the file removes them all.
export function thresholdProblems(set: ChangeSet): string[] {
  return raisedThresholds(set.before(thresholdsPath), set.after(thresholdsPath) ?? '');
}
