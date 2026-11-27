# Architecture checks

Install Node.js (a version supported by the pinned dependency-cruiser), Bun and prek. From the repository root run:

```sh
bun install --frozen-lockfile
prek install
prek run architecture --all-files
```

The pre-commit hook runs dependency-cruiser on the whole source tree, including the standalone entry while it exists. Run `bun run check:architecture` for the same graph check outside Git. New clones need their own hook installation.

The [configuration](../../../.dependency-cruiser.cjs) checks allowed local imports, production imports of tests, unresolved imports and cycles. Domain and application code may use language primitives and internal modules allowed by the layer guide. Importing Node built-ins or npm packages into those layers fails the check.

Type-only imports and re-exports participate in the graph. When a project tsconfig is present, its path mappings are used for resolution. For example, a use case may import a repository interface from `application/ports`. Importing its IndexedDB implementation from `infrastructure` fails the check.

Review responsibilities, runtime data validation, dependency injection and calls to browser globals during code review. The import graph only captures dependencies visible to static analysis. Verify behavior with use-case tests using fake ports, adapter contract tests and a scrolling test on the target device.
