const statusLine = /^Status: /;

// An accepted ADR is never rewritten; a later ADR supersedes or amends it. Only its status line
// may change, to point at that ADR. Returns why a change is forbidden, or null.
export function forbiddenAdrChange(before: string | null, after: string): string | null {
  if (before === null || !/^Status: Accepted/m.test(before)) return null;
  const old = before.split('\n');
  const next = after.split('\n');
  for (let index = 0; index < Math.max(old.length, next.length); index++) {
    const unchanged = old[index] === next[index];
    const statusUpdate = statusLine.test(old[index] ?? '') && statusLine.test(next[index] ?? '');
    if (!unchanged && !statusUpdate) return 'line ' + (index + 1) + ' of an accepted ADR changed; record the change in a new ADR';
  }
  return null;
}
