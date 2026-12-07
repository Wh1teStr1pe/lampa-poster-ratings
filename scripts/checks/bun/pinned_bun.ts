// The Bun version pinned in package.json's packageManager field.
export function pinnedBunVersion(packageJson: unknown): string | null {
  if (!packageJson || typeof packageJson !== 'object' || !('packageManager' in packageJson)) return null;
  const match = /^bun@(\d+\.\d+\.\d+)$/.exec(String(packageJson.packageManager));
  return match?.[1] ?? null;
}

// Why the running Bun cannot build this repository, or null.
export function bunVersionMismatch(pinned: string | null, running: string): string | null {
  if (pinned === null) return 'package.json pins no Bun in packageManager';
  if (pinned === running) return null;
  return 'running Bun ' + running + ', but the repository builds with Bun ' + pinned + ' (run mise install)';
}
