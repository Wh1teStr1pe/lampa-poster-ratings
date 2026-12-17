import { execFileSync } from 'node:child_process';
import { bundleName as name, checksum, releaseTag } from './artifact';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [, , repository, output] = process.argv;
if (!repository || !output) throw new Error('Expected a repository and a new output directory');

function cliff(...args: string[]) {
  return execFileSync('git-cliff', ['--config', 'cliff.toml', '--no-exec', '--use-branch-tags',
    ...args, '--repository', repository!], { encoding: 'utf8' }).trim();
}

// Only this command reads the history. Publishing jobs receive the tested bytes.
const bundle = readFileSync(join(repository, name));
mkdirSync(output);
writeFileSync(join(output, name), bundle);
writeFileSync(join(output, name + '.sha256'), checksum(bundle));

const notes = cliff('--unreleased', '--strip', 'all');
if (notes) {
  const tag = releaseTag(cliff('--bumped-version'));
  writeFileSync(join(output, 'notes.md'), notes + '\n');
  writeFileSync(join(output, 'CHANGELOG.md'), cliff('--tag', tag) + '\n');
  process.stdout.write(tag + '\n');
}
