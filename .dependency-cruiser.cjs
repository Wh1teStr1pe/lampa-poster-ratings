const { existsSync } = require('node:fs');

// The strings are project-relative paths after module resolution.
const allowed = {
  domain: ['domain/'],
  'application/ports': ['domain/', 'application/ports/'],
  'application/dto': ['domain/', 'application/dto/'],
  'application/use_cases': ['domain/', 'application/ports/', 'application/dto/', 'application/use_cases/'],
  'infrastructure/cub': ['domain/', 'application/ports/', 'infrastructure/cub/'],
  'infrastructure/repositories': ['domain/', 'application/ports/', 'infrastructure/repositories/'],
  presentation: ['domain/', 'application/use_cases/', 'presentation/'],
};

const knownSource = '^src/(?:' + Object.keys(allowed).map(layer => layer + '/').join('|') + '|tests/|bootstrap\\.ts$)';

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
      name: 'keep-core-independent',
      severity: 'error',
      from: { path: '^src/(?:domain|application)/' },
      to: { dependencyTypes: ['core', 'npm', 'npm-dev', 'npm-optional', 'npm-peer', 'npm-bundled', 'npm-no-pkg'] },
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
