import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { bundleName, checksum, releaseTag } from './artifact';

function readChannel(directory: string, name = bundleName) {
  const bundle = readFileSync(join(directory, name));
  if (readFileSync(join(directory, name + '.sha256'), 'utf8') !== checksum(bundle, name)) throw new Error('Checksum mismatch');
  return bundle;
}

function publish(directory: string, bundle: Uint8Array) {
  mkdirSync(directory);
  writeFileSync(join(directory, bundleName), bundle);
  writeFileSync(join(directory, bundleName + '.sha256'), checksum(bundle));
}

const [, , candidate, output, version, released] = process.argv;
if (!candidate || !output || !!version !== !!released) throw new Error('Expected preview, output and optional stable tag and directory');
const tag = version && releaseTag(version);
const preview = readChannel(candidate);
// The last immutable release before the rename still has its original checksum filename.
const stable = released && readChannel(released, existsSync(join(released, bundleName)) ? bundleName : 'poster-ratings.js');
const changes = released && readFileSync(join(released, 'CHANGELOG.md'));
const page = readFileSync('site/index.html', 'utf8')
  .replace(/<!-- stable -->([\s\S]*?)<!-- end stable -->/, tag ? '$1' : ' ')
  .replaceAll('{{version}}', tag ?? '');

if (stable && changes) {
  publish(output, stable);
  writeFileSync(join(output, 'CHANGELOG.md'), changes);
} else mkdirSync(output);
publish(join(output, 'preview'), preview);
writeFileSync(join(output, 'index.html'), page);
copyFileSync('site/preview.png', join(output, 'preview.png'));
