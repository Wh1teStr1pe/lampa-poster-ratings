import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { report } from '../report';
import { layersFromRules, undocumentedLayers, type BoundaryRule } from './documented_layers';

const configuration = createRequire(import.meta.url)(process.cwd() + '/.dependency-cruiser.cjs') as { forbidden?: BoundaryRule[] };
const guide = readFileSync('docs/architecture/guides/layers.md', 'utf8');
report('Documented layers', undocumentedLayers(layersFromRules(configuration.forbidden ?? []), guide)
  .map(layer => layer + ' has no row in docs/architecture/guides/layers.md'));
