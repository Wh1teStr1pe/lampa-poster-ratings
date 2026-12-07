import { miseToolVersion } from '../mise_tools';

// Why the running typos is not the one mise.toml pins, or null. `versionOutput` is `typos --version`.
export function typosVersionMismatch(miseToml: string, versionOutput: string): string | null {
  const pinned = miseToolVersion(miseToml, 'typos');
  if (pinned === null) return 'mise.toml pins no typos in [tools]';
  const running = /(\d+\.\d+\.\d+)/.exec(versionOutput)?.[1] ?? 'unknown';
  return running === pinned ? null : 'running typos ' + running + ', but mise.toml pins ' + pinned + ' (run mise install)';
}
