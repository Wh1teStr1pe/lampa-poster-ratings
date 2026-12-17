import { miseToolVersion } from '../mise_tools';

const field = (value: unknown, name: string): unknown =>
  value && typeof value === 'object' && name in value ? (value as Record<string, unknown>)[name] : undefined;

// The Bun version pinned in package.json's packageManager field, with or without a hash.
export function pinnedBunVersion(packageJson: unknown): string | null {
  const match = /^bun@(\d+\.\d+\.\d+)(?:\+\S+)?$/.exec(String(field(packageJson, 'packageManager')));
  return match?.[1] ?? null;
}

// Why the running Bun cannot build this repository, or null.
export function bunVersionMismatch(pinned: string | null, running: string): string | null {
  if (pinned === null) return 'package.json pins no Bun in packageManager';
  if (pinned === running) return null;
  return 'running Bun ' + running + ', but the repository builds with Bun ' + pinned + ' (run mise install)';
}

// The other two pins, engines.bun and mise.toml, must name the packageManager version.
export function bunPinMismatches(packageJson: unknown, miseToml: string): string[] {
  const pinned = pinnedBunVersion(packageJson);
  if (pinned === null) return [];
  const engine = field(field(packageJson, 'engines'), 'bun');
  const engines = typeof engine === 'string' ? engine : 'none';
  const mise = miseToolVersion(miseToml, 'bun') ?? 'none';
  return [
    ...(engines === pinned ? [] : ['package.json engines.bun is ' + engines + ', not ' + pinned]),
    ...(mise === pinned ? [] : ['mise.toml pins Bun ' + mise + ', not ' + pinned]),
  ];
}
