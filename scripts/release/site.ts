import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { bundleName, checksum, releaseTag } from './artifact';

function readChannel(directory: string) {
  const bundle = readFileSync(join(directory, bundleName));
  const sum = checksum(bundle);
  if (readFileSync(join(directory, bundleName + '.sha256'), 'utf8') !== sum) throw new Error('Checksum mismatch');
  return { bundle, sum };
}

function publish(directory: string, channel: ReturnType<typeof readChannel>) {
  mkdirSync(directory);
  writeFileSync(join(directory, bundleName), channel.bundle);
  writeFileSync(join(directory, bundleName + '.sha256'), channel.sum);
}

const [, , candidate, output, version, released] = process.argv;
if (!candidate || !output || !!version !== !!released) throw new Error('Expected preview, output and optional stable tag and directory');
const tag = version && releaseTag(version);
const preview = readChannel(candidate);
const stable = released && readChannel(released);
const changes = released && readFileSync(join(released, 'CHANGELOG.md'));
const page = readFileSync('site/index.html', 'utf8')
  .replace(/<!-- stable -->([\s\S]*?)<!-- end stable -->/, tag ? '$1' : ' ')
  .replaceAll('{{version}}', tag ?? '');

if (stable && changes) {
  publish(output, stable);
  writeFileSync(join(output, 'CHANGELOG.md'), changes);
} else mkdirSync(output);
publish(join(output, 'preview'), preview);
publish(join(output, 'beta'), preview);
writeFileSync(join(output, 'index.html'), page);
copyFileSync('site/preview.png', join(output, 'preview.png'));
