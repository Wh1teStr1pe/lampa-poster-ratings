import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { bundleName, checksum, releaseTag } from './artifact';
import { screenshots, webCatalog } from './catalog';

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
  .replaceAll('{{version}}', tag ?? '')
  .replaceAll('../assets/', 'assets/')
  .replace('<script id="catalog" type="application/json">{}</script>', () =>
    '<script id="catalog" type="application/json">' + webCatalog() + '</script>');

if (stable && changes) {
  publish(output, stable);
  writeFileSync(join(output, 'CHANGELOG.md'), changes);
} else mkdirSync(output);
publish(join(output, 'preview'), preview);
writeFileSync(join(output, 'index.html'), page);
// Only ship the public files referenced by the template.
mkdirSync(join(output, 'assets/brand'), { recursive: true });
for (const name of ['mark.svg', 'wordmark.svg']) {
  copyFileSync(join('assets/brand', name), join(output, 'assets/brand', name));
}
mkdirSync(join(output, 'assets/screenshots'));
for (const name of screenshots) {
  const path = join('assets/screenshots', name + '.webp');
  copyFileSync(path, join(output, path));
}
mkdirSync(join(output, 'posters'));
for (const name of ['low-tide.webp', 'eclipse.webp', 'departure.webp']) {
  copyFileSync(join('site/posters', name), join(output, 'posters', name));
}
