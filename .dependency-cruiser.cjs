const { existsSync } = require('node:fs');
const displayContract = 'application/use_cases/display_poster_ratings\\.ts$';

// The strings are project-relative paths after module resolution.
const allowed = {
  'domain/value_objects': ['domain/value_objects/'],
  'domain/services': ['domain/value_objects/', 'domain/services/'],
  'domain/entities': ['domain/value_objects/', 'domain/services/', 'domain/entities/'],
  'application/ports': ['domain/', 'application/ports/'],
  'application/dto': ['domain/', 'application/dto/'],
  'application/use_cases': ['domain/', 'application/ports/', 'application/dto/', 'application/use_cases/'],
  'infrastructure/cub': ['domain/', 'application/ports/', 'infrastructure/cub/'],
  'infrastructure/repositories/indexeddb': ['domain/', 'application/ports/', 'infrastructure/repositories/indexeddb/'],
  presentation: [displayContract, 'presentation/'],
};

const productionLayers = Object.keys(allowed).map(layer => layer + '/').join('|');
const knownSource = '^src/(?:' + productionLayers + '|tests/|bootstrap\\.ts$)';

const forbidden = Object.entries(allowed).map(([layer, targets]) => ({
  name: 'boundary-' + layer.replaceAll('/', '-'),
  severity: 'error',
  from: { path: '^src/' + layer + '/' },
  to: {
    // Check all project-local imports, including files outside src/.
    dependencyTypes: ['local', 'localmodule', 'aliased'],
    pathNot: '^src/(?:' + targets.join('|') + ')',
  },
}));

module.exports = {
  forbidden: [
    ...forbidden,
    {
      name: 'boundary-bootstrap',
      severity: 'error',
      from: { path: '^src/bootstrap\\.ts$' },
      to: { dependencyTypes: ['local', 'localmodule', 'aliased'], pathNot: '^src/(?:' + productionLayers + ')' },
    },
    {
      name: 'self-contained-display-contract',
      severity: 'error',
      from: { path: '^src/' + displayContract },
      to: {},
    },
    {
      // Name a module after its responsibility, not after its kind.
      name: 'no-generic-module-names',
      severity: 'error',
      from: { path: '^src/', pathNot: '^src/tests/' },
      to: { path: '/(?:common|helpers|helper|utils|util)(?:/|[.]ts$)' },
    },
    {
      name: 'keep-core-independent',
      severity: 'error',
      from: { path: '^src/(?:domain|application)/' },
      to: { dependencyTypes: ['core', 'npm', 'npm-dev', 'npm-optional', 'npm-peer', 'npm-bundled', 'npm-no-pkg'] },
    },
    {
      name: 'unknown-isolated-module',
      severity: 'error',
      from: { path: '^src/', pathNot: knownSource, orphan: true },
      to: {},
    },
    {
      name: 'unknown-importer',
      severity: 'error',
      from: { path: '^src/', pathNot: knownSource },
      to: {},
    },
    {
      name: 'import-known-source-location',
      severity: 'error',
      from: {},
      to: {
        path: '^src/',
        pathNot: knownSource,
      },
    },
    {
      name: 'production-must-not-import-tests',
      severity: 'error',
      from: { pathNot: '^src/tests/' },
      to: { path: '^src/tests/' },
    },
    {
      name: 'resolve-imports',
      severity: 'error',
      from: {},
      to: { couldNotResolve: true },
    },
    {
      name: 'no-import-cycles',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
  ],
  options: {
    doNotFollow: { path: '(^|/)node_modules(/|$)' },
    tsPreCompilationDeps: true,
    ...(existsSync('tsconfig.json') && { tsConfig: { fileName: 'tsconfig.json' } }),
  },
};
