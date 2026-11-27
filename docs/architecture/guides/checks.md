# Architecture checks

Install Node.js (a version supported by the pinned dependency-cruiser), Bun and prek. From the repository root run:

```sh
bun install --frozen-lockfile
prek install
prek run architecture --all-files
```

The pre-commit hook runs dependency-cruiser on the TypeScript source tree. Run `bun run check:architecture` for the same graph check outside Git. New clones need their own hook installation.

The [configuration](../../../.dependency-cruiser.cjs) checks allowed local imports, production imports of tests, unresolved imports and cycles. Domain and application code may use language primitives and internal modules allowed by the layer guide. Importing Node built-ins or npm packages into those layers fails the check.

Type-only imports and re-exports participate in the graph. When a project tsconfig is present, its path mappings are used for resolution. For example, a use case may import a repository interface from `application/ports`. Importing its IndexedDB implementation from `infrastructure` fails the check.

The hook rejects imports between the CUB and IndexedDB adapters in both directions. It permits a use case to import from `application/dto/`. Reviewers verify that two distinct use cases share the contract before extracting a DTO. The integration suite exercises both allowed and forbidden imports against the real dependency-cruiser configuration.

Review responsibilities, runtime data validation, dependency injection and calls to browser globals during code review. The import graph only captures dependencies visible to static analysis. Follow the red, green, refactor cycle. Run `bun test src/tests/unit` and `bun test src/tests/integration`. Run `bun run typecheck` to check the inner layers with an ECMAScript-only library, the browser entry with DOM types, and the test sources with their own configuration. Verify scrolling on the target TV separately.

The integration suite exercises the distributed bundle in headless Chromium on offline default and Cardify detail fixtures. After installing dependencies, run `bunx playwright-core install chromium` once. Rebuild the bundle before testing changes to its source.
