const { existsSync } = require('node:fs');

// The strings are project-relative paths after module resolution.
const allowed = {
  domain: ['domain/'],
  'application/ports': ['domain/', 'application/ports/'],
  'application/use_cases': ['domain/', 'application/ports/', 'application/use_cases/'],
  infrastructure: ['domain/', 'application/ports/', 'infrastructure/'],
  presentation: ['domain/', 'application/ports/', 'application/use_cases/', 'presentation/'],
};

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
      name: 'import-known-source-location',
      severity: 'error',
      from: {},
      to: {
        path: '^src/',
        pathNot: '^src/(?:domain/|application/(?:ports|use_cases)/|infrastructure/|presentation/|tests/|bootstrap\\.ts$)',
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
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    ...(existsSync('tsconfig.json') && { tsConfig: { fileName: 'tsconfig.json' } }),
  },
};
