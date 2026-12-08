import { miseToolVersion } from '../mise_tools';

// Why the running Node is not the one mise.toml pins, or null. dependency-cruiser and knip run on
// Node, so it is pinned to an exact version like Bun. `versionOutput` is `node --version`.
export function nodeVersionMismatch(miseToml: string, versionOutput: string): string | null {
  const pinned = miseToolVersion(miseToml, 'node');
  if (pinned === null) return 'mise.toml pins no Node in [tools]';
  if (!/^\d+\.\d+\.\d+$/.test(pinned)) return 'mise.toml pins Node ' + pinned + '; pin an exact version';
  const running = /^v?(\d+\.\d+\.\d+)\s*$/.exec(versionOutput)?.[1] ?? 'unknown';
  return running === pinned ? null : 'running Node ' + running + ', but mise.toml pins ' + pinned + ' (run mise install)';
}
